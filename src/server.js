require('dotenv').config();
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const path = require('path');
const db = require('./db');
const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret-change-this',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 8
  }
}));
const safeUser = u => ({ id: u.id, name: u.name, email: u.email, phone: u.phone });
function auth(req,res,next){ if(!req.session.userId) return res.status(401).json({error:'Please log in first.'}); next(); }
app.get('/api/doctors', (req,res) => res.json(db.prepare('SELECT * FROM doctors ORDER BY name').all()));
app.get('/api/me', (req,res) => { if(!req.session.userId) return res.json({user:null}); const u=db.prepare('SELECT id,name,email,phone FROM users WHERE id=?').get(req.session.userId); res.json({user:u || null}); });
app.post('/api/register', async (req,res) => {
 const {name,email,password,phone=''}=req.body;
 if(!name || !email || !password || password.length<6) return res.status(400).json({error:'Enter your name, email and a password of at least 6 characters.'});
 try { const hash=await bcrypt.hash(password,12); const result=db.prepare('INSERT INTO users(name,email,password_hash,phone) VALUES(?,?,?,?)').run(name.trim(),email.trim().toLowerCase(),hash,phone.trim()); req.session.userId=result.lastInsertRowid; res.status(201).json({user:{id:result.lastInsertRowid,name:name.trim(),email:email.trim().toLowerCase(),phone}}); }
 catch(e){ if(String(e).includes('UNIQUE')) return res.status(409).json({error:'An account with this email already exists.'}); res.status(500).json({error:'Could not create account.'}); }
});
app.post('/api/login', async (req,res) => { const {email,password}=req.body; const u=db.prepare('SELECT * FROM users WHERE email=?').get(String(email||'').trim().toLowerCase()); if(!u || !await bcrypt.compare(password||'',u.password_hash)) return res.status(401).json({error:'Invalid email or password.'}); req.session.userId=u.id; res.json({user:safeUser(u)}); });
app.post('/api/logout',(req,res)=>req.session.destroy(()=>res.json({message:'Logged out.'})));
app.get('/api/appointments',auth,(req,res)=>{ const rows=db.prepare(`SELECT a.*,d.name AS doctor_name,d.specialty,d.fee FROM appointments a JOIN doctors d ON d.id=a.doctor_id WHERE a.user_id=? ORDER BY a.appointment_date DESC,a.appointment_time`).all(req.session.userId); res.json(rows); });
app.post('/api/appointments',auth,(req,res)=>{
 const {doctorId,date,time,reason=''}=req.body;
 if(!doctorId || !date || !time) return res.status(400).json({error:'Choose a doctor, date and time.'});
 const today=new Date(); today.setHours(0,0,0,0); const chosen=new Date(`${date}T00:00:00`);
 if(Number.isNaN(chosen.getTime()) || chosen<today) return res.status(400).json({error:'Please choose today or a future date.'});
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return res.status(400).json({error:'Choose a valid appointment time.'});
 if(!db.prepare('SELECT id FROM doctors WHERE id=?').get(doctorId)) return res.status(404).json({error:'Doctor not found.'});
 try { const r=db.prepare('INSERT INTO appointments(user_id,doctor_id,appointment_date,appointment_time,reason) VALUES(?,?,?,?,?)').run(req.session.userId,doctorId,date,time,reason.trim()); res.status(201).json({id:r.lastInsertRowid,message:'Appointment booked successfully.'}); }
 catch(e){ if(String(e).includes('UNIQUE')) return res.status(409).json({error:'That time slot is already booked. Please choose another time.'}); res.status(500).json({error:'Could not book appointment.'}); }
});
app.patch('/api/appointments/:id/cancel',auth,(req,res)=>{ const r=db.prepare("UPDATE appointments SET status='Cancelled' WHERE id=? AND user_id=? AND status='Booked'").run(req.params.id,req.session.userId); if(!r.changes) return res.status(404).json({error:'Active appointment not found.'}); res.json({message:'Appointment cancelled.'}); });
app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'..','public','index.html')));
app.listen(PORT,()=>console.log(`Doctor Appointment Booking System running at http://localhost:${PORT}`));

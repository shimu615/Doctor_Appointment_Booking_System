const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, '..', 'doctor_appointments.db'));
db.pragma('journal_mode = WAL');
db.exec(`
CREATE TABLE IF NOT EXISTS users (
 id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
 password_hash TEXT NOT NULL, phone TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS doctors (
 id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, specialty TEXT NOT NULL,
 qualification TEXT NOT NULL, experience INTEGER NOT NULL, fee INTEGER NOT NULL,
 available_days TEXT NOT NULL, available_time TEXT NOT NULL, about TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS appointments (
 id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, doctor_id INTEGER NOT NULL,
 appointment_date TEXT NOT NULL, appointment_time TEXT NOT NULL, reason TEXT,
 status TEXT NOT NULL DEFAULT 'Booked', created_at TEXT DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id), FOREIGN KEY(doctor_id) REFERENCES doctors(id),
 UNIQUE(doctor_id, appointment_date, appointment_time)
);
`);
const count = db.prepare('SELECT COUNT(*) AS n FROM doctors').get().n;
if (!count) {
 const insert = db.prepare(`INSERT INTO doctors (name,specialty,qualification,experience,fee,available_days,available_time,about) VALUES (?,?,?,?,?,?,?,?)`);
 const doctors = [
  ['Dr. Ayesha Rahman','Cardiologist','MBBS, MD (Cardiology)',12,1200,'Sun, Mon, Tue, Wed','10:00 AM - 2:00 PM','Experienced in preventive cardiology, hypertension and heart health.'],
  ['Dr. Tanvir Ahmed','Dermatologist','MBBS, DDV, FCPS',9,900,'Sun, Tue, Thu','4:00 PM - 8:00 PM','Treats common skin, hair and nail conditions.'],
  ['Dr. Nusrat Jahan','Pediatrician','MBBS, FCPS (Pediatrics)',11,1000,'Mon, Wed, Fri','9:00 AM - 1:00 PM','Provides child wellness, vaccination and pediatric care.'],
  ['Dr. Mahmud Hasan','Neurologist','MBBS, MD (Neurology)',15,1500,'Sun, Mon, Thu','3:00 PM - 7:00 PM','Special interest in headaches, epilepsy and neurological care.'],
  ['Dr. Farzana Islam','Gynecologist','MBBS, FCPS (Gynae & Obs)',10,1100,'Tue, Wed, Fri','10:00 AM - 2:00 PM','Women’s health, reproductive care and routine consultations.'],
  ['Dr. Imran Chowdhury','Orthopedic Surgeon','MBBS, MS (Orthopedics)',14,1300,'Sun, Tue, Thu','5:00 PM - 9:00 PM','Joint, bone, sports injury and mobility consultations.']
 ];
 const tx = db.transaction(rows => rows.forEach(d => insert.run(...d)));
 tx(doctors);
}
module.exports = db;

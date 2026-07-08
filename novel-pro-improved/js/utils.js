// ฟังก์ชันกลางที่ใช้ร่วมกันหลายไฟล์

// กัน XSS: ใช้ทุกจุดที่เอา user input (title, content, comment, bio, ...) ไปใส่ innerHTML
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// เอาไว้ใส่ใน <textarea> โดยเฉพาะ ต้องกันเคส "</textarea>" ที่จะปิดแท็กก่อนเวลา
// นอกเหนือจากนั้นใช้ escapeHtml ตามปกติได้เลยเพราะ textarea แสดงผล entity ให้อัตโนมัติ
function escapeForTextarea(str) {
  return escapeHtml(str);
}

// ขึ้นบรรทัดใหม่ -> <br> สำหรับแสดงเนื้อหาบทที่ผ่าน escape มาแล้วเท่านั้น
function nl2br(escapedStr) {
  return escapedStr.replace(/\n/g, '<br>');
}

// --- Password hashing (SHA-256 + salt ผ่าน Web Crypto) ---
// หมายเหตุ: นี่คือการป้องกันระดับพื้นฐานสำหรับแอปที่เก็บข้อมูลใน localStorage
// ไม่เทียบเท่า bcrypt/argon2 ฝั่ง server แต่ดีกว่าเก็บ plain text มาก
async function hashPassword(password, salt) {
  const enc = new TextEncoder();
  const data = enc.encode(salt + ':' + password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function generateSalt() {
  const arr = new Uint8Array(16);
  crypto.getRandomValues(arr);
  return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
}

// --- อ่านไฟล์รูปที่ผู้ใช้อัปโหลดแล้วปรับขนาด/บีบอัดก่อนเก็บเป็น base64 ---
// รูปจากมือถือมักมีขนาดไฟล์หลาย MB ถ้าเก็บดิบๆ ลง localStorage จะเต็มโควตาเร็วมาก
// (localStorage มักจำกัดแค่ ~5MB ต่อโดเมน) จึงย่อขนาดภาพและบีบอัดคุณภาพก่อนเสมอ
function resizeImageToDataUrl(file, maxWidth = 800, maxHeight = 1000, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('อ่านไฟล์ไม่สำเร็จ'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('โหลดรูปไม่สำเร็จ'));
      img.onload = () => {
        let { width, height } = img;
        const ratio = Math.min(1, maxWidth / width, maxHeight / height);
        width = Math.max(1, Math.round(width * ratio));
        height = Math.max(1, Math.round(height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        // คง PNG ไว้ถ้าต้นฉบับเป็น PNG (อาจมีพื้นหลังโปร่งใส) นอกนั้นบีบอัดเป็น JPEG เพื่อลดขนาดไฟล์
        const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outputType, quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// questions.js
// ข้อมูลคำถามและฟังก์ชันสำหรับวาดป้ายจราจรบน Canvas
const trafficQuestions = [
    {
        id: "no_entry",
        question: "ป้ายวงกลมพื้นแดง มีแถบขาวแนวนอนตรงกลาง หมายความว่าอย่างไร?",
        options: ["ห้ามเข้า", "ห้ามจอด", "ทางตัน", "ให้ทาง"],
        answer: 0,
        draw: (ctx, w, h) => {
            const cx = w/2, cy = h/2, r = w/2 - 10;
            // พื้นแดง
            ctx.fillStyle = '#e74c3c';
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fill();
            // แถบขาว
            ctx.fillStyle = 'white';
            ctx.fillRect(cx - r*0.65, cy - r*0.18, r*1.3, r*0.36);
        }
    },
    {
        id: "stop",
        question: "ป้ายแปดเหลี่ยมสีแดง มีตัวอักษรสีขาว หมายความว่าอย่างไร?",
        options: ["ห้ามเข้า", "ห้ามแซง", "หยุดรถ", "ระวังคนข้ามถนน"],
        answer: 2,
        draw: (ctx, w, h) => {
            const cx = w/2, cy = h/2, r = w/2 - 10;
            ctx.fillStyle = '#e74c3c';
            ctx.beginPath();
            for(let i=0; i<8; i++) {
                const angle = (Math.PI/4) * i - Math.PI/8;
                const x = cx + Math.cos(angle) * r;
                const y = cy + Math.sin(angle) * r;
                if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
            }
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 4;
            ctx.stroke();

            ctx.fillStyle = 'white'; 
            ctx.font = `bold ${r*0.5}px sans-serif`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText("หยุด", cx, cy);
        }
    },
    {
        id: "speed_limit_50",
        question: "ป้ายวงกลมขอบแดง พื้นขาว มีตัวเลข 50 หมายความว่าอย่างไร?",
        options: ["ห้ามใช้ความเร็วต่ำกว่า 50", "ให้กระโดด 50 ครั้ง", "จำกัดความเร็วไม่เกิน 50 กม./ชม.", "ถนนสาย 50"],
        answer: 2,
        draw: (ctx, w, h) => {
            const cx = w/2, cy = h/2, r = w/2 - 10;
            ctx.fillStyle = '#e74c3c';
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = 'white';
            ctx.beginPath(); ctx.arc(cx, cy, r*0.75, 0, Math.PI*2); ctx.fill();
            
            ctx.fillStyle = 'black'; 
            ctx.font = `bold ${r*0.8}px sans-serif`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText("50", cx, cy + r*0.1);
        }
    },
    {
        id: "no_u_turn",
        question: "ป้ายวงกลมขอบแดง มีลูกศรโค้งกลับและถูกขีดฆ่า หมายความว่าอย่างไร?",
        options: ["ห้ามเลี้ยวขวา", "ห้ามกลับรถ", "ให้กลับรถได้", "ทางโค้งอันตราย"],
        answer: 1,
        draw: (ctx, w, h) => {
            const cx = w/2, cy = h/2, r = w/2 - 10;
            // ขอบและพื้น
            ctx.fillStyle = '#e74c3c';
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = 'white';
            ctx.beginPath(); ctx.arc(cx, cy, r*0.8, 0, Math.PI*2); ctx.fill();
            
            // วาดลูกศร U-Turn (กลับรถไปทางขวา)
            ctx.strokeStyle = 'black';
            ctx.lineWidth = r*0.2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(cx, cy - r*0.2, r*0.35, 0, Math.PI, true);
            ctx.moveTo(cx - r*0.35, cy - r*0.2); ctx.lineTo(cx - r*0.35, cy + r*0.4);
            ctx.moveTo(cx + r*0.35, cy - r*0.2); ctx.lineTo(cx + r*0.35, cy + r*0.3); // ฝั่งหัวลูกศร
            ctx.stroke();

            // หัวลูกศร
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.moveTo(cx + r*0.35, cy + r*0.5);
            ctx.lineTo(cx + r*0.1, cy + r*0.2);
            ctx.lineTo(cx + r*0.6, cy + r*0.2);
            ctx.fill();

            // เส้นทแยงขีดฆ่า
            ctx.strokeStyle = '#e74c3c';
            ctx.lineWidth = r*0.2;
            ctx.beginPath();
            // ขีดจากซ้ายบนลงขวาล่าง
            const offset = r * 0.55;
            ctx.moveTo(cx - offset, cy - offset);
            ctx.lineTo(cx + offset, cy + offset);
            ctx.stroke();
        }
    },
    {
        id: "no_parking",
        question: "ป้ายวงกลมขอบแดง พื้นน้ำเงิน มีเส้นทแยงขีดฆ่า 1 เส้น หมายความว่าอย่างไร?",
        options: ["ห้ามจอดรถ", "ห้ามหยุดรถ", "ห้ามแซง", "ห้ามกลับรถ"],
        answer: 0,
        draw: (ctx, w, h) => {
            const cx = w/2, cy = h/2, r = w/2 - 10;
            ctx.fillStyle = '#e74c3c';
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#2980b9'; // พื้นน้ำเงิน
            ctx.beginPath(); ctx.arc(cx, cy, r*0.8, 0, Math.PI*2); ctx.fill();
            
            ctx.strokeStyle = '#e74c3c';
            ctx.lineWidth = r*0.2;
            ctx.beginPath();
            const offset = r * 0.55;
            ctx.moveTo(cx - offset, cy - offset);
            ctx.lineTo(cx + offset, cy + offset);
            ctx.stroke();
        }
    },
    {
        id: "yield",
        question: "ป้ายสามเหลี่ยมหัวกลับ ขอบแดง หมายความว่าอย่างไร?",
        options: ["หยุด", "ให้ทาง", "ระวัง", "ทางร่วมทางแยก"],
        answer: 1,
        draw: (ctx, w, h) => {
            const cx = w/2, cy = h/2, r = w/2 - 10;
            
            // ฟังก์ชันวาดสามเหลี่ยมหัวกลับ
            const drawTriangle = (radius, color) => {
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.moveTo(cx, cy + radius); // จุดล่างสุด
                ctx.lineTo(cx - radius*0.866, cy - radius/2); // ซ้ายบน
                ctx.lineTo(cx + radius*0.866, cy - radius/2); // ขวาบน
                ctx.closePath();
                ctx.fill();
            };
            
            drawTriangle(r, '#e74c3c');
            drawTriangle(r * 0.7, 'white');
        }
    },
    {
        id: "go_straight",
        question: "ป้ายวงกลมพื้นสีน้ำเงิน มีลูกศรสีขาวชี้ขึ้น หมายความว่าอย่างไร?",
        options: ["ให้ตรงไป", "ทางตัน", "ให้เลี้ยวซ้าย", "ระวังทางข้างหน้า"],
        answer: 0,
        draw: (ctx, w, h) => {
            const cx = w/2, cy = h/2, r = w/2 - 10;
            ctx.fillStyle = '#2980b9';
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fill();
            
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.moveTo(cx, cy - r*0.5); // Top point of arrow
            ctx.lineTo(cx - r*0.4, cy + r*0.1); 
            ctx.lineTo(cx - r*0.15, cy + r*0.1);
            ctx.lineTo(cx - r*0.15, cy + r*0.6);
            ctx.lineTo(cx + r*0.15, cy + r*0.6);
            ctx.lineTo(cx + r*0.15, cy + r*0.1);
            ctx.lineTo(cx + r*0.4, cy + r*0.1);
            ctx.fill();
        }
    },
    {
        id: "no_right_turn",
        question: "ป้ายวงกลมขอบแดง มีลูกศรชี้ขวาและถูกขีดฆ่า หมายความว่าอย่างไร?",
        options: ["ห้ามกลับรถ", "ห้ามเลี้ยวซ้าย", "ห้ามเลี้ยวขวา", "ทางโค้งขวา"],
        answer: 2,
        draw: (ctx, w, h) => {
            const cx = w/2, cy = h/2, r = w/2 - 10;
            ctx.fillStyle = '#e74c3c';
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = 'white';
            ctx.beginPath(); ctx.arc(cx, cy, r*0.8, 0, Math.PI*2); ctx.fill();
            
            // Black arrow pointing right
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.moveTo(cx + r*0.5, cy); // Arrow tip
            ctx.lineTo(cx - r*0.1, cy - r*0.4);
            ctx.lineTo(cx - r*0.1, cy - r*0.15);
            ctx.lineTo(cx - r*0.6, cy - r*0.15);
            ctx.lineTo(cx - r*0.6, cy + r*0.15);
            ctx.lineTo(cx - r*0.1, cy + r*0.15);
            ctx.lineTo(cx - r*0.1, cy + r*0.4);
            ctx.fill();

            // Red slash
            ctx.strokeStyle = '#e74c3c';
            ctx.lineWidth = r*0.2;
            ctx.beginPath();
            const offset = r * 0.55;
            ctx.moveTo(cx - offset, cy - offset);
            ctx.lineTo(cx + offset, cy + offset);
            ctx.stroke();
        }
    },
    {
        id: "crossroad",
        question: "ป้ายสี่เหลี่ยมข้าวหลามตัดสีเหลือง มีกากบาทสีดำ (+) หมายความว่าอย่างไร?",
        options: ["โรงพยาบาล", "ทางแยกตัดกัน", "ห้ามจอด", "ให้ทาง"],
        answer: 1,
        draw: (ctx, w, h) => {
            const cx = w/2, cy = h/2, side = w/2 - 15;
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(Math.PI / 4); // Rotate 45 deg
            
            ctx.fillStyle = '#f1c40f'; // Yellow
            ctx.fillRect(-side, -side, side*2, side*2);
            ctx.strokeStyle = 'black';
            ctx.lineWidth = 4;
            ctx.strokeRect(-side, -side, side*2, side*2);
            
            ctx.restore();
            
            // Black Plus
            ctx.fillStyle = 'black';
            ctx.fillRect(cx - side*0.6, cy - side*0.15, side*1.2, side*0.3);
            ctx.fillRect(cx - side*0.15, cy - side*0.6, side*0.3, side*1.2);
        }
    },
    {
        id: "traffic_light_ahead",
        question: "ป้ายสี่เหลี่ยมข้าวหลามตัดสีเหลือง มีวงกลม แดง เหลือง เขียว หมายความว่าอย่างไร?",
        options: ["จุดพักรถ", "ทางม้าลาย", "ระวังคนข้ามถนน", "สัญญาณไฟจราจรข้างหน้า"],
        answer: 3,
        draw: (ctx, w, h) => {
            const cx = w/2, cy = h/2, side = w/2 - 15;
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(Math.PI / 4); // Rotate 45 deg
            
            ctx.fillStyle = '#f1c40f'; // Yellow
            ctx.fillRect(-side, -side, side*2, side*2);
            ctx.strokeStyle = 'black';
            ctx.lineWidth = 4;
            ctx.strokeRect(-side, -side, side*2, side*2);
            
            ctx.restore();
            
            // Black traffic light box
            ctx.fillStyle = 'black';
            ctx.fillRect(cx - side*0.4, cy - side*0.8, side*0.8, side*1.6);
            
            // Lights
            ctx.fillStyle = '#e74c3c'; // red
            ctx.beginPath(); ctx.arc(cx, cy - side*0.45, side*0.2, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#f1c40f'; // yellow
            ctx.beginPath(); ctx.arc(cx, cy, side*0.2, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#2ecc71'; // green
            ctx.beginPath(); ctx.arc(cx, cy + side*0.45, side*0.2, 0, Math.PI*2); ctx.fill();
        }
    }
];

// Helper ฟังก์ชันสำหรับวาดลง Canvas
function renderSignOnCanvas(canvasId, questionTemplate) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    questionTemplate.draw(ctx, canvas.width, canvas.height);
}

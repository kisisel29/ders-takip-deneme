import React, { useMemo } from "react";

interface MathMascotProps {
  message?: string;
}

// Her gün farklı matematik soruları ve motivasyon mesajları
const dailyQuestions = [
  "Bugünün sorusu: Düzenli takip, düzenli başarı! 📚",
  "Bugünün sorusu: 2 + 2 = ? (Cevap: Başarı!) ✨",
  "Bugünün sorusu: Her ders bir adım, her ödev bir kazanım! 🎯",
  "Bugünün sorusu: x² + y² = ? (Cevap: Başarı formülü!) 📐",
  "Bugünün sorusu: Sabır + Çalışma = Başarı! 💪",
  "Bugünün sorusu: π sayısı sonsuz, başarılarınız da öyle! ∞",
  "Bugünün sorusu: Her problem bir çözüm, her çözüm bir öğrenme! 🧮",
  "Bugünün sorusu: Matematik = Mantık + Pratik! 🎓",
  "Bugünün sorusu: Bugün öğrendikleriniz, yarının temelidir! 🌟",
  "Bugünün sorusu: 1 gün çalışma = 1 adım ileri! 🚀",
  "Bugünün sorusu: Hatalar öğrenmenin bir parçasıdır! 💡",
  "Bugünün sorusu: Zor sorular = Güçlü beyin! 🧠",
  "Bugünün sorusu: Her ders bir yatırım, her ödev bir kazanç! 💰",
  "Bugünün sorusu: Matematik hayatın dilidir! 🌍",
  "Bugünün sorusu: Sabırla çalışan, başarıya ulaşır! ⏰",
  "Bugünün sorusu: Küçük adımlar, büyük sonuçlar! 👣",
  "Bugünün sorusu: Öğrenmek asla geç değildir! ⏳",
  "Bugünün sorusu: Her soru bir fırsat, her çözüm bir zafer! 🏆",
  "Bugünün sorusu: Matematik = Eğlence + Öğrenme! 🎉",
  "Bugünün sorusu: Düzenli çalışma = Sürekli gelişim! 📈",
  "Bugünün sorusu: Bugün yapılanlar, yarının başarısıdır! 🌅",
  "Bugünün sorusu: Her deneme bir deneyim, her deneyim bir ders! 📖",
  "Bugünün sorusu: Matematik zihni güçlendirir! 💪",
  "Bugünün sorusu: Öğrenmek için asla geç değil! 🎓",
  "Bugünün sorusu: Her ders bir hazine, her ödev bir mücevher! 💎",
  "Bugünün sorusu: Sabır + Azim = Başarı! 🎯",
  "Bugünün sorusu: Matematik = Mantık + Yaratıcılık! 🎨",
  "Bugünün sorusu: Her soru bir bulmaca, her çözüm bir zafer! 🧩",
  "Bugünün sorusu: Öğrenmek için en iyi zaman şimdi! ⚡",
  "Bugünün sorusu: Düzenli takip = Sürekli başarı! 📊",
  "Bugünün sorusu: Her gün yeni bir şey öğren! 🌱",
];

// Bugünün tarihine göre deterministik bir soru seç
function getTodaysQuestion(): string {
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
  const index = dayOfYear % dailyQuestions.length;
  return dailyQuestions[index];
}

export function MathMascot({ message }: MathMascotProps) {
  const todaysQuestion = useMemo(() => {
    return message || getTodaysQuestion();
  }, [message]);

  return (
    <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-teal-50 to-yellow-50 rounded-2xl border-2 border-teal-300/50 shadow-lg">
      {/* Robot mascot */}
      <div className="flex-shrink-0">
        <svg className="w-20 h-20 text-teal-500" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2">
          {/* Robot body */}
          <rect x="25" y="30" width="50" height="50" rx="5" fill="currentColor" opacity="0.15" />
          <rect x="25" y="30" width="50" height="50" rx="5" stroke="currentColor" strokeWidth="2.5" />
          {/* Robot head */}
          <rect x="30" y="15" width="40" height="20" rx="3" fill="currentColor" opacity="0.15" />
          <rect x="30" y="15" width="40" height="20" rx="3" stroke="currentColor" strokeWidth="2.5" />
          {/* Eyes */}
          <circle cx="40" cy="25" r="3.5" fill="currentColor" />
          <circle cx="60" cy="25" r="3.5" fill="currentColor" />
          {/* Smile */}
          <path d="M 40 32 Q 50 38, 60 32" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* Antenna */}
          <line x1="50" y1="15" x2="50" y2="5" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="50" cy="5" r="2.5" fill="currentColor" />
          {/* Arms */}
          <line x1="25" y1="45" x2="15" y2="40" stroke="currentColor" strokeWidth="2.5" />
          <line x1="25" y1="55" x2="15" y2="60" stroke="currentColor" strokeWidth="2.5" />
          <line x1="75" y1="45" x2="85" y2="40" stroke="currentColor" strokeWidth="2.5" />
          <line x1="75" y1="55" x2="85" y2="60" stroke="currentColor" strokeWidth="2.5" />
          {/* Math symbol on chest */}
          <text x="50" y="62" fontSize="24" textAnchor="middle" fontWeight="bold" fill="currentColor">=</text>
        </svg>
      </div>
      
      {/* Message */}
      <div className="flex-1">
        <p className="text-sm font-semibold text-teal-900 leading-relaxed">
          {todaysQuestion}
        </p>
      </div>
      
      {/* Decorative math symbols */}
      <div className="flex-shrink-0 flex flex-col gap-1 text-teal-400/40">
        <span className="text-2xl font-bold">+</span>
        <span className="text-xl font-bold">×</span>
        <span className="text-2xl font-bold">=</span>
      </div>
    </div>
  );
}


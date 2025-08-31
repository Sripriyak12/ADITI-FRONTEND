export const questions = [
  // Core Score Components (6 Questions)
  {
    id: "utility_on_time",
    question: "अपने पिछले 12 मासिक बिलों (जैसे बिजली, किराया) के बारे में सोचें, आपने कितने बिलों का भुगतान समय पर किया?",
    options: [
      { text: "सभी 12 बिल", value: 12 },
      { text: "10 से 11 बिल", value: 10 },
      { text: "8 से 9 बिल", value: 8 },
      { text: "7 बिल या उससे कम", value: 6 },
    ],
  },
  {
    id: "employment_stability",
    question: "आप अपने वर्तमान नियोक्ता के साथ या अपने वर्तमान व्यवसाय में कितने समय से हैं?",
    options: [
      { text: "5 साल से अधिक", value: 1.0 },
      { text: "3 से 5 साल", value: 0.8 },
      { text: "1 से 3 साल", value: 0.6 },
      { text: "1 साल से कम", value: 0.2 },
    ],
  },
  {
    id: "residence_stability",
    question: "आप अपने वर्तमान पते पर कितने समय से रह रहे हैं?",
    options: [
      { text: "5 साल से अधिक", value: 1.0 },
      { text: "3 से 5 साल", value: 0.8 },
      { text: "1 से 3 साल", value: 0.6 },
      { text: "1 साल से कम", value: 0.2 },
    ],
  },
  {
    id: "sim_age_months",
    question: "आप अपना वर्तमान प्राथमिक मोबाइल नंबर कितने समय से उपयोग कर रहे हैं?",
    options: [
      { text: "2 साल से अधिक", value: 24 },
      { text: "1 से 2 साल", value: 18 },
      { text: "1 साल से कम", value: 6 },
    ],
  },
  {
    id: "avg_monthly_spend",
    question: "औसतन, UPI या वॉलेट जैसे डिजिटल तरीकों का उपयोग करके आपका सामान्य मासिक खर्च कितना है?",
    options: [
      { text: "₹25,000 से अधिक", value: 25000 },
      { text: "₹10,000 से ₹25,000", value: 17500 },
      { text: "₹5,000 से ₹10,000", value: 7500 },
      { text: "₹5,000 से कम", value: 2500 },
    ],
  },
  {
    id: "subscription_payment_method",
    question: "आप आम तौर पर सब्सक्रिप्शन (जैसे OTT, मोबाइल प्लान) के भुगतान का प्रबंधन कैसे करते हैं?",
    options: [
      { text: "वे मेरे बैंक/कार्ड से ऑटो-पे पर हैं", value: 1.0 },
      { text: "मैं उनका भुगतान मैन्युअल रूप से करता हूँ, लेकिन हमेशा समय पर", value: 0.8 },
      { text: "मैं कभी-कभी कुछ दिनों के लिए नियत तिथि भूल जाता हूँ", value: 0.3 },
      { text: "मैं किसी भी सब्सक्रिप्शन सेवा का उपयोग नहीं करता हूँ", value: 0.5 },
    ],
  },
  // Critical Financial Habits (2 Questions)
  {
    id: "loan_goal_value",
    question: "आपका प्राथमिक लक्ष्य क्या है जिसके लिए आप यह लोन चाहते हैं?",
    options: [
      { text: "कोई व्यवसाय शुरू करने या उसका विस्तार करने के लिए", value: 1.0 },
      { text: "शिक्षा या कौशल पाठ्यक्रम के लिए", value: 0.8 },
      { text: "किसी व्यक्तिगत आपातकाल के लिए", value: 0.4 },
      { text: "एक महंगी वस्तु खरीदने के लिए", value: 0.1 },
    ],
  },
  {
    id: "debt_to_income_ratio",
    question: "आपकी मासिक आय का लगभग कितना प्रतिशत मौजूदा ऋणों/EMI का भुगतान करने में खर्च होता है?",
    options: [
      { text: "0% - मैं कर्ज मुक्त हूँ", value: 1.0 },
      { text: "1% से 20%", value: 0.8 },
      { text: "21% से 40%", value: 0.5 },
      { text: "40% से अधिक", value: 0.1 },
    ],
  },
];
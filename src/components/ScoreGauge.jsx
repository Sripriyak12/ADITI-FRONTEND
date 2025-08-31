// ScoreGauge.jsx (FINAL CORRECTED VERSION)
import React, { useEffect, useRef } from "react";

export default function ScoreGauge({ score }) {
  const canvasRef = useRef(null);
  const riskTextRef = useRef(null);
  const highRef = useRef(null);
  const mediumRef = useRef(null);
  const lowRef = useRef(null);

  useEffect(() => {
    // **-- The Fix: Add a check to ensure `score` is a valid number AND all refs are assigned. --**
    if (typeof score !== 'number' || score === null || score === undefined ||
        !canvasRef.current || !riskTextRef.current || !highRef.current || !mediumRef.current || !lowRef.current) {
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let currentScore = 300;
    let targetScore = score;
    let prevScore = 300;
    const minScore = 300, maxScore = 900;
    const centerX = canvas.width / 2;
    const centerY = canvas.height * 0.9;
    const radius = 140;
    const startAngle = Math.PI, endAngle = 2 * Math.PI;

    function mapScoreToAngle(s) {
      return (
        startAngle +
        ((s - minScore) / (maxScore - minScore)) * (endAngle - startAngle)
      );
    }

    function drawGauge(s) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const segments = [
        { from: 300, to: 499, color1: "#ff4d4d", color2: "#b30000" },
        { from: 500, to: 699, color1: "#ffb84d", color2: "#cc7a00" },
        { from: 700, to: 900, color1: "#66cc66", color2: "#267326" },
      ];
      ctx.lineWidth = 20;
      segments.forEach((seg) => {
        const grad = ctx.createLinearGradient(
          centerX - radius,
          centerY,
          centerX + radius,
          centerY
        );
        grad.addColorStop(0, seg.color1);
        grad.addColorStop(1, seg.color2);
        ctx.beginPath();
        ctx.arc(
          centerX,
          centerY,
          radius,
          mapScoreToAngle(seg.from),
          mapScoreToAngle(seg.to)
        );
        ctx.strokeStyle = grad;
        ctx.stroke();
      });
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = minScore; i <= maxScore; i += 10) {
        const angle = mapScoreToAngle(i);
        const isMajor = i % 100 === 0;
        const tickLength = isMajor ? 12 : 5;
        const lineWidth = isMajor ? 2 : 1;
        const innerX = centerX + (radius - 15) * Math.cos(angle);
        const innerY = centerY + (radius - 15) * Math.sin(angle);
        const outerX =
          centerX + (radius - 15 + tickLength) * Math.cos(angle);
        const outerY =
          centerY + (radius - 15 + tickLength) * Math.sin(angle);
        ctx.beginPath();
        ctx.moveTo(innerX, innerY);
        ctx.lineTo(outerX, outerY);
        ctx.lineWidth = lineWidth;
        ctx.strokeStyle = "#444";
        ctx.stroke();
        if (isMajor) {
          const labelX = centerX + (radius + 25) * Math.cos(angle);
          const labelY = centerY + (radius + 25) * Math.sin(angle);
          ctx.fillStyle = "#000";
          ctx.font = "bold 14px Arial";
          ctx.fillText(i, labelX, labelY);
        }
      }
      ctx.font = "bold 42px Arial";
      ctx.fillStyle = s < 500 ? "red" : s < 700 ? "orange" : "green";
      ctx.fillText(Math.round(s), centerX, centerY - 40);
      const angle = mapScoreToAngle(s);
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(
        centerX + (radius - 10) * Math.cos(angle),
        centerY + (radius - 10) * Math.sin(angle)
      );
      ctx.lineWidth = 4;
      ctx.strokeStyle = "black";
      ctx.shadowColor = "rgba(0,0,0,0.4)";
      ctx.shadowBlur = 6;
      ctx.stroke();
      ctx.shadowBlur = 0;
      const grd = ctx.createRadialGradient(centerX, centerY, 2, centerX, centerY, 10);
      grd.addColorStop(0, "#fff");
      grd.addColorStop(1, "#333");
      ctx.beginPath();
      ctx.arc(centerX, centerY, 8, 0, 2 * Math.PI);
      ctx.fillStyle = grd;
      ctx.fill();
    }

    function highlightRisk(s) {
      const riskText = riskTextRef.current;
      const high = highRef.current;
      const med = mediumRef.current;
      const low = lowRef.current;
      
      [high, med, low].forEach((el) => {
        el.style.color = "#aaa";
        el.classList.remove("font-bold");
      });
      
      if (s < 500) { 
        high.style.color = "red";
        high.classList.add("font-bold");
        riskText.textContent =
          "Risk: HIGH " + (s > prevScore ? "⬆" : s < prevScore ? "⬇" : "");
        riskText.style.color = "red";
      } else if (s < 700) {
        med.style.color = "orange";
        med.classList.add("font-bold");
        riskText.textContent =
          "Risk: MEDIUM " + (s > prevScore ? "⬆" : s < prevScore ? "⬇" : "");
        riskText.style.color = "orange";
      } else {
        low.style.color = "green";
        low.classList.add("font-bold");
        riskText.textContent =
          "Risk: LOW " + (s > prevScore ? "⬆" : s < prevScore ? "⬇" : "");
        riskText.style.color = "green";
      }
    }

    function animateGauge() {
      if (currentScore < targetScore) {
        currentScore += (targetScore - currentScore) * 0.05;
        if (Math.abs(targetScore - currentScore) < 1) currentScore = targetScore;
      } else if (currentScore > targetScore) {
        currentScore -= (currentScore - targetScore) * 0.05;
        if (Math.abs(targetScore - currentScore) < 1) currentScore = targetScore;
      }
      drawGauge(currentScore);
      highlightRisk(Math.round(currentScore));
      if (currentScore !== targetScore) requestAnimationFrame(animateGauge);
    }
    animateGauge();

  }, [score]);

  return (
    <div className="flex flex-col items-center justify-center w-full">
      <div ref={riskTextRef} className="font-bold text-center mb-2">
        Your A.D.I.T.I. Score
      </div>
      <div className="flex flex-col items-center" style={{ width: "400px" }}>
        <canvas ref={canvasRef} width={400} height={300} className="mx-auto"></canvas>
        <div className="flex justify-between mt-2 text-sm font-semibold w-full">
          <div ref={highRef} className="px-2 py-1 rounded">High Risk</div>
          <div ref={mediumRef} className="px-2 py-1 rounded">Medium Risk</div>
          <div ref={lowRef} className="px-2 py-1 rounded">Low Risk</div>
        </div>
      </div>
    </div>
  );
}
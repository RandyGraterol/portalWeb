import React, { useState, useEffect } from "react";

interface TypewriterProps {
  text: string;
  speed?: number; // milisegundos entre letras
  className?: string;
}

const Typewriter: React.FC<TypewriterProps> = ({ text, speed = 100, className }) => {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setDisplayedText(text.slice(0, i + 1));
      i++;
      if (i === text.length) {
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return (
    <h2 className={`whitespace-pre-wrap ${className}`}>
      {displayedText}
      <span className="animate-pulse">|</span>
    </h2>
  );
};

export default Typewriter;

"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export function TextType({
  words = ["Compare Properties", "Explore Premium Homes", "Find Better Investments", "Choose Your Dream Home"],
  typingSpeed = 65,
  deletingSpeed = 35,
  pauseDuration = 1800,
  typeEffect = "fade",
  deleteMode = "backspace",
  cursorStyle = "bar",
  cursorGlide = true,
  showCursor = true,
  loop = true,
  startOnVisible = true,
  textColors = ["var(--primary)"],
  className = "",
  cursorClassName = "",
}) {
  const containerRef = useRef(null);
  const textSpanRef = useRef(null);
  const [currentText, setCurrentText] = useState("");
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isVisible, setIsVisible] = useState(() => !startOnVisible);

  // Determine current active color
  const colorsArray = Array.isArray(textColors) ? textColors : [textColors];
  const activeColor = colorsArray[currentWordIndex % colorsArray.length] || "var(--primary)";

  // IntersectionObserver for startOnVisible
  useEffect(() => {
    if (!startOnVisible) return;

    const element = containerRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [startOnVisible]);

  // Main Typing / Deleting Loop
  useEffect(() => {
    if (!isVisible || words.length === 0) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      const motionTimer = setTimeout(() => {
        setCurrentText(words[currentWordIndex] || "");
      }, 0);
      return () => clearTimeout(motionTimer);
    }

    let timeoutId;
    const currentWord = words[currentWordIndex] || "";

    if (!isDeleting) {
      if (currentText.length < currentWord.length) {
        timeoutId = setTimeout(() => {
          const nextChar = currentWord[currentText.length];
          setCurrentText((prev) => prev + nextChar);

          if (typeEffect === "fade" && textSpanRef.current) {
            gsap.fromTo(
              textSpanRef.current,
              { opacity: 0.82 },
              { opacity: 1, duration: 0.12, ease: "power1.out" }
            );
          }
        }, typingSpeed);
      } else {
        if (loop || currentWordIndex < words.length - 1) {
          timeoutId = setTimeout(() => {
            setIsDeleting(true);
          }, pauseDuration);
        }
      }
    } else {
      if (deleteMode === "instant") {
        timeoutId = setTimeout(() => {
          setCurrentText("");
          setIsDeleting(false);
          setCurrentWordIndex((prev) => (prev + 1) % words.length);
        }, deletingSpeed);
      } else {
        if (currentText.length > 0) {
          timeoutId = setTimeout(() => {
            setCurrentText((prev) => prev.slice(0, -1));
          }, deletingSpeed);
        } else {
          timeoutId = setTimeout(() => {
            setIsDeleting(false);
            const nextIndex = currentWordIndex + 1;
            if (nextIndex < words.length || loop) {
              setCurrentWordIndex((prev) => (prev + 1) % words.length);
            }
          }, 50);
        }
      }
    }

    return () => clearTimeout(timeoutId);
  }, [
    isVisible,
    currentText,
    isDeleting,
    currentWordIndex,
    words,
    typingSpeed,
    deletingSpeed,
    pauseDuration,
    typeEffect,
    deleteMode,
    loop,
  ]);

  return (
    <span
      ref={containerRef}
      className={`text-type-container ${className}`}
      style={{ "--text-type-color": activeColor }}
    >
      <span ref={textSpanRef} className="text-type-text">
        {currentText}
      </span>
      {showCursor && (
        <span
          aria-hidden="true"
          className={`text-type-cursor cursor-${cursorStyle} ${
            cursorGlide ? "cursor-glide" : ""
          } ${cursorClassName}`}
        />
      )}
    </span>
  );
}

export default TextType;

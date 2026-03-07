import React from "react";
import { motion } from "framer-motion";

const Home = () => {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0b1f3a 0%, #081428 50%, #020617 100%)",
        color: "white",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        padding: "20px",
        position: "relative",
        overflow: "hidden",
        fontFamily: "Segoe UI, Inter, sans-serif",
      }}
    >
      {/* Glow background effect */}
      <div
        style={{
          position: "absolute",
          width: "500px",
          height: "500px",
          background: "#1da1f2",
          filter: "blur(160px)",
          opacity: 0.25,
          top: "-100px",
          left: "-100px",
          borderRadius: "50%",
        }}
      />

      <div
        style={{
          position: "absolute",
          width: "400px",
          height: "400px",
          background: "#2563eb",
          filter: "blur(140px)",
          opacity: 0.2,
          bottom: "-100px",
          right: "-100px",
          borderRadius: "50%",
        }}
      />

      {/* Main content */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        style={{ maxWidth: "900px", zIndex: 1 }}
      >
        <h1
          style={{
            fontSize: "3.5rem",
            marginBottom: "1rem",
            fontWeight: "800",
            background: "linear-gradient(90deg, #38bdf8, #60a5fa, #22d3ee)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
         Stryv E-Commerce Solutions
        </h1>

        <h2
          style={{
            fontSize: "2.2rem",
            marginBottom: "1.2rem",
            fontWeight: "600",
            letterSpacing: "0.5px",
          }}
        >
          Build. Scale. Sell Smarter.
        </h2>

        <p
          style={{
            maxWidth: "750px",
            margin: "0 auto",
            opacity: 0.9,
            fontSize: "1.15rem",
            lineHeight: "1.7",
          }}
        >
          Transform your business with Stryv’s intelligent e-commerce platform. Manage products, customers, and orders with ease while delivering fast, secure, and engaging shopping experiences. Our scalable cloud-powered system helps you grow faster and succeed in the digital marketplace.
        </p>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          style={{
            marginTop: "2.5rem",
            display: "flex",
            gap: "20px",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >

        </motion.div>
      </motion.div>
    </div>
  );
};

export default Home;
import { motion, useReducedMotion } from "framer-motion";

export default function Mobile3DFallback() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative flex justify-center items-center">
      {/* Fake ground shadow */}
      <div className="absolute bottom-4 w-48 h-10 bg-black/40 blur-2xl rounded-full" />

      <motion.img
        src="/illustrations/recruiting-3d.png"
        alt="Job portal recruiting illustration"
        className="w-full max-w-sm mx-auto relative z-10"
        animate={
          reduceMotion
            ? {}
            : { y: [0, -8, 0], scale: [1, 1.02, 1] }
        }
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        loading="lazy"
        draggable={false}
      />
    </div>
  );
}

export default function ParticlesBackground() {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden">

      {/* Base Background */}
      <div className="absolute inset-0 bg-neutral-950" />

      {/* Floating Particles */}
      <div className="absolute inset-0">
        {[...Array(25)].map((_, i) => (
          <span
            key={i}
            className="particle"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${6 + Math.random() * 6}s`,
            }}
          />
        ))}
      </div>

      {/* Glow Overlay */}
      <div
        className="absolute top-[-200px] left-[-200px] w-[500px] h-[500px]
        bg-blue-600/20 rounded-full blur-[160px]"
      />

      <div
        className="absolute bottom-[-200px] right-[-200px] w-[500px] h-[500px]
        bg-purple-600/20 rounded-full blur-[160px]"
      />
    </div>
  );
}

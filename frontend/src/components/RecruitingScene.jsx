import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF, Float, Stage } from "@react-three/drei";
import { useRef, useEffect } from "react";
import * as THREE from "three";

/* ================= MODEL ================= */
function Model({ mouse }) {
  const { scene } = useGLTF("/models/recruiting.glb");
  const ref = useRef();

  // Auto-fit model: compute bounding box and scale/center
  useEffect(() => {
    if (!ref.current) return;

    try {
      // compute bbox of the loaded scene
      const box = new THREE.Box3().setFromObject(ref.current);
      const size = new THREE.Vector3();
      box.getSize(size);
      const center = new THREE.Vector3();
      box.getCenter(center);

      const maxDim = Math.max(size.x, size.y, size.z);
      const desiredSize = 2.5; // slightly larger for recruiting model
      const scale = maxDim > 0 ? desiredSize / maxDim : 1;

      ref.current.scale.setScalar(scale);

      // re-center the model so it's grounded at y=0
      ref.current.position.sub(center.multiplyScalar(scale));
      // lift slightly so it doesn't clip into ground
      ref.current.position.y += desiredSize * 0.05;

      // Ensure color textures are interpreted in sRGB for correct PBR colors
      ref.current.traverse((obj) => {
        if (!obj.isMesh) return;
        const mat = obj.material;
        if (!mat) return;
        const mats = Array.isArray(mat) ? mat : [mat];
        mats.forEach((m) => {
          try {
            if (m.map) m.map.encoding = THREE.sRGBEncoding;
            if (m.emissiveMap) m.emissiveMap.encoding = THREE.sRGBEncoding;
            if (m.roughnessMap) m.roughnessMap.encoding = THREE.LinearEncoding;
            if (m.metalnessMap) m.metalnessMap.encoding = THREE.LinearEncoding;
            m.needsUpdate = true;
          } catch (err) {
            // ignore per-material errors
          }
        });
      });

      console.log("GLTF loaded: children=", ref.current.children.length, "bbox size=", size, "scale=", scale);
    } catch (err) {
      console.warn("Auto-fit failed", err);
    }
  }, [scene]);

  useFrame(() => {
    if (!ref.current) return;

    /* 🖱️ SUBTLE CURSOR TILT */
    ref.current.rotation.x += ((mouse.y * 0.1) - ref.current.rotation.x) * 0.03;
    ref.current.rotation.y += ((mouse.x * 0.15) - ref.current.rotation.y) * 0.03;

    /* 🖱️ SCROLL ROTATION (PROFESSIONAL) */
    const scrollY = window.scrollY;
    ref.current.rotation.y += scrollY * 0.0002;
  });

  return (
    <primitive
      ref={ref}
      object={scene}
      // scale/position will be adjusted in useEffect auto-fit
      position={[0, 0, 0]}
      rotation={[0, Math.PI * 0.15, 0]}
    />
  );
}

/* ================= SCENE ================= */
export default function RecruitingScene() {
  const mouse = useRef({ x: 0, y: 0 });

  return (
    <div
      className="relative flex justify-center items-center"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        mouse.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        mouse.current.y = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
      }}
      onMouseLeave={() => {
        mouse.current.x = 0;
        mouse.current.y = 0;
      }}
    >
      {/* FAKE GROUND SHADOW (ANCHORS MODEL) */}
      <div className="absolute bottom-8 w-96 h-16 bg-black/40 blur-3xl rounded-full z-0" />

      {/* GLOW EFFECT */}
      <div className="absolute inset-0 bg-gradient-to-t from-blue-600/10 via-transparent to-purple-600/5 rounded-3xl blur-3xl" />

      <Canvas
        shadows
        dpr={[0.8, 1.5]}
        gl={{ 
          antialias: true, 
          powerPreference: "high-performance",
          alpha: true,
          stencil: false,
          depth: true,
          preserveDrawingBuffer: false,
          failIfMajorPerformanceCaveat: false
        }}
        camera={{ position: [0, 2, 6], fov: 35 }}
        style={{ height: 550 }}
        onCreated={({ gl }) => {
          // configure renderer for correct PBR output and listen for context lost
          try {
            gl.outputEncoding = THREE.sRGBEncoding;
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.2;
            gl.shadowMap.enabled = true;
            gl.shadowMap.type = THREE.PCFSoftShadowMap;

            // Add context lost/restored handlers
            gl.domElement.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              console.warn("WebGL context lost — consider lowering DPR or model complexity");
            });

            gl.domElement.addEventListener("webglcontextrestored", () => {
              console.log("WebGL context restored");
            });

            // Set pixel ratio limits
            gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          } catch (err) {
            console.warn("Renderer configuration failed", err);
          }
        }}
      >
        {/* 🌫️ DEPTH = CINEMATIC */}
        <fog attach="fog" args={["#0f0f23", 8, 15]} />

        {/* Use Stage for nicer environment & PBR lighting */}
        <Stage intensity={1.1} environment="studio" contactShadow={true}>
          <Float speed={0.8} rotationIntensity={0.06} floatIntensity={0.3}>
            <Model mouse={mouse.current} />
          </Float>
        </Stage>

        {/* LOCK CONTROLS (NO USER DRAG) */}
        <OrbitControls enableZoom={false} enablePan={false} enableRotate={false} />
      </Canvas>
    </div>
  );
}

/* PRELOAD MODEL */
useGLTF.preload("/models/recruiting.glb");

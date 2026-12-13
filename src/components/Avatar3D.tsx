"use client";

import { Canvas } from "@react-three/fiber";
import { Environment, useAnimations, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef } from "react";
import type { Group } from "three";
import { SkeletonUtils } from "three-stdlib";

const MODEL = "/models/model.glb";
const ANIMATIONS = "/models/idle.glb";

function Avatar() {
  const group = useRef<Group>(null);
  const avatar = useGLTF(MODEL);
  const anims = useGLTF(ANIMATIONS);

  // Skinned meshes must be cloned with their skeleton.
  const scene = useMemo(() => SkeletonUtils.clone(avatar.scene), [avatar.scene]);
  const { actions, names } = useAnimations(anims.animations, group);

  useEffect(() => {
    const idle = names[0] ? actions[names[0]] : null;
    idle?.reset().fadeIn(0.3).play();
    return () => {
      idle?.fadeOut(0.3);
    };
  }, [actions, names]);

  return (
    <group ref={group} position={[0, -0.8, 0]}>
      <primitive object={scene} />
    </group>
  );
}

export default function Avatar3D() {
  return (
    <Canvas camera={{ position: [0, 1.4, 4], fov: 35 }} dpr={[1, 2]} aria-hidden>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 2]} intensity={1} />
      <Suspense fallback={null}>
        <Avatar />
        <Environment preset="studio" />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(MODEL);
useGLTF.preload(ANIMATIONS);

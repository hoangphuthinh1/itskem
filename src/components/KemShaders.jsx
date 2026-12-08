import React, { Component, useEffect, useState } from 'react';
import {
  Shader,
  MeshGradient,
  FlowingGradient,
  Aurora,
  Satin,
  Strands,
  FloatingParticles,
  StudioBackground,
  DotGrid,
  CursorTrail,
  CursorRipples,
  FilmGrain,
  Vignette
} from 'shaders/react';

class ShaderErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <div className="shader-fallback" style={{ background: this.props.fallback }} />;
    }
    return this.props.children;
  }
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  return reduced;
}

function SafeShaderFrame({ fallback, children, className = '' }) {
  const reduced = useReducedMotion();

  return (
    <div className={`kem-shader-layer ${className}`} style={{ background: fallback }}>
      {!reduced && (
        <ShaderErrorBoundary fallback={fallback}>
          {children}
        </ShaderErrorBoundary>
      )}
    </div>
  );
}

/** 1. Preloader Shader: Luon lua satin xanh navy dung mau logo Kem */
export function PreloaderShader() {
  return (
    <SafeShaderFrame fallback="#1E3A8A">
      <Shader className="kem-shader-canvas">
        <Satin
          color="#1E3A8A"
          highlightColor="#4A6FD8"
          foldCount={5}
          foldDirection={112}
          foldDepth={0.5}
          foldWidth={0.22}
          pinning={0.32}
          speed={0.55}
          breeze={0.4}
          gloss={0.16}
          anisotropy={0.7}
          bloom={0.42}
          sheen={0.52}
          lightAngle={215}
          fill={0.38}
        />
        <Vignette color="#0C173E" radius={0.55} falloff={0.68} intensity={0.68} />
      </Shader>
    </SafeShaderFrame>
  );
}

/** 2. Hero Shader: Nen chuyen sac navy - vang am, hat sang tuong tac chuot va gon song nhe */
export function HeroShader() {
  return (
    <SafeShaderFrame fallback="#0E1A40">
      <Shader className="kem-shader-canvas">
        <MeshGradient
          stops={[
            { color: '#09112A', position: 0 },
            { color: '#1E3A8A', position: 0.36 },
            { color: '#2748A8', position: 0.62 },
            { color: '#132457', position: 0.84 },
            { color: '#D98A1A', position: 1 }
          ]}
          colorSpace="oklab"
          count={6}
          smoothness={2.6}
          variation={0.4}
          swirl={0.24}
          drift={0.52}
          speed={0.6}
          seed={14}
        />
        <FloatingParticles
          particleColor="#F8FAFC"
          shape="glow"
          count={850}
          particleSize={1.3}
          softness={0.68}
          speed={0.16}
          angle={86}
          speedVariance={0.4}
          angleVariance={42}
          randomness={0.35}
          twinkle={0.65}
          cursorStrength={0.7}
        />
        <CursorRipples
          intensity={5}
          decay={8}
          radius={0.42}
          chromaticSplit={0.3}
          edges="mirror"
        />
        <FilmGrain strength={0.14} bias={2.2} animated={false} />
        <Vignette color="#070D1F" radius={0.58} falloff={0.68} intensity={0.65} />
      </Shader>
    </SafeShaderFrame>
  );
}

/** 3. Story Shader: Anh sang studio sang min tren nen giay am cho phan cau chuyen "Kem" */
export function StoryShader() {
  return (
    <SafeShaderFrame fallback="#F4F4F2" className="kem-shader-layer--light-paper">
      <Shader className="kem-shader-canvas">
        <StudioBackground
          color="#F7F7F5"
          keyColor="#FFFFFF"
          keyIntensity={68}
          keySoftness={72}
          fillColor="#EEF3FC"
          fillIntensity={44}
          fillSoftness={80}
          backColor="#FFF8EB"
          backIntensity={36}
          backSoftness={85}
          brightness={80}
          ambientIntensity={35}
          ambientSpeed={1.0}
          seed={7}
        />
        <DotGrid
          color="#1E3A8A"
          density={28}
          dotSize={0.055}
          offset={0.5}
          speed={0.07}
          speedVariance={0.2}
          twinkle={0.2}
        />
      </Shader>
    </SafeShaderFrame>
  );
}

/** 4. Student Safety Shader: Dai lua chuyen sac navy - vang cho khoi cam ket an toan Nguoi hoc */
export function StudentAccentShader() {
  return (
    <SafeShaderFrame fallback="#162D70">
      <Shader className="kem-shader-canvas">
        <FlowingGradient
          colorA="#0E1B47"
          colorB="#1E3A8A"
          colorC="#2C54BC"
          colorD="#E59B22"
          colorSpace="oklch"
          speed={0.52}
          distortion={0.62}
          seed={22}
        />
        <FilmGrain strength={0.12} bias={2} animated={false} />
        <Vignette color="#0A1538" radius={0.55} falloff={0.7} intensity={0.55} />
      </Shader>
    </SafeShaderFrame>
  );
}

/** 5. Tutor Section Shader: Satin navy ket hop Aurora vang - xanh cho layout rieng cua Nguoi huong dan */
export function TutorSectionShader() {
  return (
    <SafeShaderFrame fallback="#101E4A">
      <Shader className="kem-shader-canvas">
        <Satin
          color="#132459"
          highlightColor="#3B62C6"
          foldCount={6}
          foldDirection={68}
          foldDepth={0.44}
          foldWidth={0.2}
          pinning={0.28}
          speed={0.42}
          breeze={0.34}
          gloss={0.14}
          sheen={0.48}
          bloom={0.38}
          fill={0.34}
        />
        <Aurora
          colorA="#1E3A8A"
          colorB="#F59E0B"
          colorC="#60A5FA"
          colorSpace="oklab"
          balance={48}
          intensity={38}
          curtainCount={3}
          speed={1.6}
          waviness={55}
          rayDensity={16}
          height={115}
          seed={9}
        />
        <Vignette color="#08102A" radius={0.52} falloff={0.7} intensity={0.72} />
      </Shader>
    </SafeShaderFrame>
  );
}

/** 6. Dual CTA Shader: Nen Strands + MeshGradient + CursorTrail cho khung 2 nut hanh dong cuoi trang */
export function DualCtaShader() {
  return (
    <SafeShaderFrame fallback="#0E193E">
      <Shader className="kem-shader-canvas">
        <MeshGradient
          stops={[
            { color: '#0A1229', position: 0 },
            { color: '#1E3A8A', position: 0.42 },
            { color: '#2F55BC', position: 0.72 },
            { color: '#F59E0B', position: 1 }
          ]}
          colorSpace="oklab"
          count={5}
          smoothness={2.3}
          variation={0.4}
          swirl={-0.28}
          drift={0.58}
          speed={0.75}
          seed={42}
        />
        <Strands
          speed={0.38}
          amplitude={1.7}
          frequency={0.34}
          lineCount={7}
          lineWidth={0.04}
          softness={0.2}
          spread={0.36}
          stops={[
            { color: '#60A5FA', position: 0 },
            { color: '#F8FAFC', position: 0.5 },
            { color: '#F59E0B', position: 1 }
          ]}
          colorSpace="oklab"
          colorVariance={0.85}
          colorSpeed={0.55}
        />
        <CursorTrail
          colorA="#F59E0B"
          colorB="#60A5FA"
          radius={0.62}
          length={0.55}
          shrink={0.9}
          softness={0.85}
          colorSpace="oklab"
        />
        <Vignette color="#070D21" radius={0.55} falloff={0.66} intensity={0.62} />
      </Shader>
    </SafeShaderFrame>
  );
}

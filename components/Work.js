import styles from '../styles/homeStyles/Work.module.css'
import { Canvas, extend, useFrame, useLoader, useThree } from "@react-three/fiber"
import { Color, Texture, TextureLoader, Vector3 } from 'three';
import * as THREE from 'three'
import { Html, shaderMaterial } from '@react-three/drei';
import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import slideVertex from "../shaders/slideVertex.vert"
import slideFragment from "../shaders/slideFragment.frag"
import { workSlideShow } from '../data';
import { useRouter } from 'next/router'
import gsap from 'gsap';
import { Transition } from 'react-transition-group';

const SlideShaderMaterial = shaderMaterial(
    { uVelo: 0, uTime: 0, uHover: 0, uColor: new Color(1, 0.2, 1), uTexture: new Texture(), uMouse: new Vector3(), uPosition: new Vector3(), uProgress: 0, uMeshScale: new THREE.Vector2(1, 1), uMeshPosition: new THREE.Vector2(0, 0), uViewSize: new THREE.Vector2(1, 1) },
    slideVertex,
    slideFragment
)

extend({ SlideShaderMaterial })

const HTML = ({ hovered, textRef, title, id }) => {
    const nodeRef = useRef(null);

    const animate = () => {
        if (nodeRef.current) {
            gsap.killTweensOf(nodeRef.current)
            gsap.fromTo(nodeRef.current, { y: '100%' }, {
                y: '0%',
                duration: 0.4,
                ease: 'power3.out'
            })
        }
    }
    const animateOut = () => {
        if (nodeRef.current) {
            gsap.killTweensOf(nodeRef.current)
            gsap.to(nodeRef.current, {
                y: '100%',
                duration: 0.4,
                ease: 'power3.in'
            })
        }
    }

    return (
        <Html center style={{ pointerEvents: 'none', backgroundColor: 'transparent' }}>
            <div style={{ overflow: 'hidden', height: '12vw', display: 'flex', alignItems: 'center' }}>
                <Transition
                    in={hovered}
                    nodeRef={nodeRef}
                    onEnter={animate}
                    onExit={animateOut}
                    unmountOnExit
                    mountOnEnter
                    timeout={400}
                >
                    <p ref={nodeRef} id={`workName-${id}`} style={{ fontFamily: 'dharma M', fontSize: '10vw', lineHeight: 1.1, whiteSpace: 'nowrap', color: 'rgba(255, 255, 255, 0.9)', letterSpacing: '5px', textShadow: '0 2px 16px rgba(0, 0, 0, 0.65)' }}>{title}</p>
                </Transition>
            </div>

        </Html>
    )
}

const Picture = ({ veloRef, cover, index, id, totalSlides, stateRef, title, link, size, onHoverChange }) => {
    const ref = useRef()
    const meshRef = useRef()
    const textRef = useRef()
    const ref2 = useRef()
    // const hover = useRef(false)
    const [hovered, setHovered] = useState(false)
    const hoverTargetRef = useRef(0)
    const router = useRouter()

    const { gl, viewport } = useThree()

    useEffect(() => {
        const handleContextRestored = () => {
            console.log('restored')
        }
        const domElement = gl.domElement
        domElement.addEventListener('webglcontextrestored', handleContextRestored)
        return () => {
            domElement.removeEventListener('webglcontextrestored', handleContextRestored)
        }
    }, [gl])

    // useEffect(()=> {
    //     console.log(ref.current.uTexture)
    // }, [ref.current])

    // const getViewSize = () => {
    //     const fovInRadians = (camera.fov * Math.PI) / 180;
    //     const height = Math.abs(
    //         camera.position.z * Math.tan(fovInRadians / 2) * 2
    //     );

    //     return { width: height * camera.aspect, height}
    // }

    // useEffect(() => {
    //     const viewSize = getViewSize()
    //     ref.current.uViewSize.x = viewSize.width;
    //     ref.current.uViewSize.y = viewSize.height;
    // }, [])

    const onImageClick = () => {

        // ref.current.uMeshPosition.x = x / widthViewUnit;
        // ref.current.uMeshPosition.y = y / heightViewUnit;

        // ref.current.uMeshScale.x = widthViewUnit;
        // ref.current.uMeshScale.y = heightViewUnit
    }

    const onHover = (value) => {
        const isHovered = value > 0
        hoverTargetRef.current = isHovered ? 1 : 0
        // hover.current = !(hover.current)
        setHovered(isHovered)
        onHoverChange(id, isHovered)
        console.log(isHovered)
    }

    const navigate = () => {
        // router.push('/works/work')
        hoverTargetRef.current = 0
        setHovered(false)
        onHoverChange(id, false)
        if (link) {
            window.open(link, "_blank", "noopener,noreferrer")
        }
        // hover.current = false
    }

    const mouse = (e) => {
        if (ref.current) ref.current.uMouse.copy(e.point)
    }
    useFrame(({ clock }) => {
        if (ref.current) {
            ref.current.uTime = clock.getElapsedTime()
            ref.current.uHover = THREE.MathUtils.lerp(ref.current.uHover, hoverTargetRef.current, 0.12)
            ref.current.uMeshScale.set(size[0], size[1])
        }
        if (meshRef.current && stateRef?.current) {
            const spacing = Math.max(0.85, Math.min(1.5, size[0] * 1.5))
            const startOffset = Math.min(1, viewport.width * 0.45)
            const totalTravel = startOffset + spacing * (totalSlides - 1)
            meshRef.current.position.x = (spacing * index + startOffset) - stateRef.current.x * totalTravel
            if (ref.current) ref.current.uPosition.copy(meshRef.current.position)
        }
        if (ref.current && veloRef?.current !== undefined) {
            ref.current.uVelo = THREE.MathUtils.lerp(ref.current.uVelo, veloRef.current, 0.1)
        }
    })

    // if (hovered) {
    // gsap.from(textRef.current, {
    //     y: 10
    // })
    // }


    const textureSrc = cover.startsWith('/') ? cover : `/${cover}`
    const [image] = useLoader(TextureLoader, [textureSrc])
    return (
        <>
            <mesh onClick={() => navigate()} onPointerEnter={() => onHover(1)} onPointerLeave={() => onHover(0)} onPointerMove={(e) => mouse(e)} ref={meshRef}>
                <planeGeometry ref={ref2} args={size} />
                <slideShaderMaterial ref={ref} uTexture={image} />
                {/* <Html style={{backgroundColor: 'red', pointerEvents: 'none'}}>
                    <div >
                        <h1>TEST</h1>
                        <h1>Test</h1>
                    </div>
                </Html> */}

                <HTML id={id} title={title} hovered={hovered} textRef={textRef} />

            </mesh>
        </>
    )
}


const Work = ({ veloRef, stateRef }) => {
    const sectionRef = useRef(null)
    const [shouldRenderCanvas, setShouldRenderCanvas] = useState(false)
    const [size, setSize] = useState([1, 0.7, 16, 16])
    const [hoveredId, setHoveredId] = useState(null)

    useEffect(() => {
        const section = sectionRef.current
        if (!section) return

        if (typeof IntersectionObserver === 'undefined') {
            setShouldRenderCanvas(true)
            return
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setShouldRenderCanvas(true)
                    observer.disconnect()
                }
            },
            { rootMargin: '100% 0px' }
        )

        observer.observe(section)
        return () => observer.disconnect()
    }, [])

    useEffect(() => {
        const handleSize = () => {
            const screenWidth = window.innerWidth
            if (screenWidth <= 500) {
                setSize([0.55, 0.35, 16, 16])
            } else {
                setSize([1, 0.7, 16, 16])
            }
        }

        handleSize()
        window.addEventListener('resize', handleSize)
        return () => {
            window.removeEventListener('resize', handleSize)
        }
    }, [])

    const handleHoverChange = (id, isHovered) => {
        setHoveredId((prev) => {
            if (isHovered) return id
            return prev === id ? null : prev
        })
    }

    useEffect(() => {
        document.body.style.cursor = hoveredId !== null ? 'pointer' : 'auto'
        return () => {
            document.body.style.cursor = 'auto'
        }
    }, [hoveredId])

    return (
        <section id="work" ref={sectionRef} className={styles.work}>
            <div className={styles.workContainer}>
                <div>
                    <p>WORK</p>
                </div>
                {/* <p className={styles.workName}>TRINAC</p> */}
            </div>

            <nav aria-label="Selected work" className={styles.srOnly}>
                {workSlideShow.map((slide) => (
                    <a key={slide.id} href={slide.link} target="_blank" rel="noopener noreferrer">
                        {slide.title}
                    </a>
                ))}
            </nav>

            {shouldRenderCanvas && (
                <Canvas style={{ position: 'absolute', left: 0, top: 0, zIndex: 2, pointerEvents: 'all' }} camera={{ fov: 8, position: [0, 0, 10] }} >

                    <Suspense fallback={null}>
                        {workSlideShow.map((slide, index) => (
                            <Picture
                                veloRef={veloRef}
                                stateRef={stateRef}
                                key={slide.id}
                                index={index}
                                totalSlides={workSlideShow.length}
                                size={size}
                                onHoverChange={handleHoverChange}
                                {...slide}
                            />
                        ))}
                    </Suspense>
                </Canvas>
            )}



            {/* <div className={styles.absoluteCircle1}></div>
            <div className={styles.absoluteCircle2}></div> */}
        </section>
    );
}

export default Work;

import styles from '../styles/homeStyles/Me.module.css'
import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, extend, useFrame, useLoader } from "@react-three/fiber"
import { Color, Texture, TextureLoader, Vector2, Vector3 } from 'three';
import fragment from "../shaders/fragment.frag"
import vertex from "../shaders/vertex.vert"
import { shaderMaterial } from '@react-three/drei';
import Navbar from './navbar/Navbar';



const MyShaderMaterial = shaderMaterial(
    { uTime: 0, uColor: new Color(1, 0.2, 1), uTexture: new Texture(), uOpacity: 0 },
    vertex,
    fragment
)

extend({ MyShaderMaterial })


const WavePlaceholder = () => (
    <mesh position={[0, -0.05, 0]}>
        <planeGeometry args={[0.4, 0.4, 1, 1]} />
        <meshBasicMaterial color="#141414" transparent opacity={0.35} />
    </mesh>
)

const Wave = () => {
    const ref = useRef()
    const meshRef = useRef()
    useFrame(({ clock }, delta) => {
        if (ref.current) {
            ref.current.uTime = clock.getElapsedTime()
            ref.current.uOpacity = Math.min(1, ref.current.uOpacity + delta * 3)
        }
    })


    // const hover = (pointer) => {
    //     const lastname = document.getElementById('lastname')
    //     const canvas = document.getElementById('canvas')
    //     lastname.style.zIndex = pointer == 'over' ? -1 : -2
    //     canvas.style.zIndex = pointer == 'over' ? -2 : -1
    //     console.log(pointer)
    // }

    const [image] = useLoader(TextureLoader, ['/me-optimized.jpg'])
    const aspect = image?.image?.width ? image.image.height / image.image.width : 1
    return (
        <mesh position={[0, -0.05, 0]} ref={meshRef}>
            <planeGeometry args={[0.4, 0.4 * aspect, 16, 16]} />
            <myShaderMaterial ref={ref} uTexture={image} transparent />
        </mesh>
    )
}
const Me = () => {
    const [innerWidth, setInnerWidth] = useState()

    const getInnerWidth = () => {
        setInnerWidth(window.innerWidth)
        // console.log(innerWidth)
    }

    useEffect(() => {
        getInnerWidth()
        window.addEventListener('resize', getInnerWidth)

        return () => {
            window.removeEventListener('resize', getInnerWidth)
        }
    }, [])

    return (
        <>
            {/* <Navbar /> */}
            <section id="me" className={styles.me}>
                <div className={styles.meMain}>
                    <div className={styles.meMainContainer}>
                        <div className={styles.firstName}>
                            <p id='top' >ADEBAYO</p>
                            <p >A SOFTWARE</p>
                        </div>
                        <div className={styles.mobileImage}>
                            <img style={{ width: '100%' }} src='/me-optimized.jpg' alt='Adebayo Olowofoyeku' fetchPriority='high' />
                        </div>
                        <div data-scroll data-scroll-speed="1" id='lastname' className={styles.lastName}>
                            <p>OLOWOFOYEKU</p>
                            <p>DEVELOPER</p>
                        </div>
                        {/* <div className='spin'>
                        <img alt='spin' width={160} height={160} src='../media/scroll.svg' />
                    </div> */}
                    </div>
                </div>
                {innerWidth > 500 && (
                    <Canvas id='canvas' camera={{ fov: 8, position: [0, 0, 5] }} style={{ position: 'absolute', left: 0, top: 0, zIndex: -1, pointerEvents: 'none' }}>

                        <Suspense fallback={<WavePlaceholder />}>
                            <Wave />
                        </Suspense>
                    </Canvas>
                )}
            </section>
        </>
    );
}

export default Me;
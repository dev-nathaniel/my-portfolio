precision mediump float;
varying vec2 vUv;
uniform vec3 uColor;
uniform float uTime;
uniform float uOpacity;
uniform sampler2D uTexture;
varying float vWave;

void main() {
    float wave = vWave * 0.1;
    vec3 texture = texture2D(uTexture, vUv + wave).rgb;
    gl_FragColor = vec4(texture, uOpacity);
}
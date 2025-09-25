import { RENDER_HEIGHT, RENDER_WiDTH } from 'src/common/constants';
import { Vec2 } from 'src/common/utils/three-utils';
import {
  BufferGeometry,
  Camera,
  Float32BufferAttribute,
  FloatType,
  GLSL3,
  Mesh,
  NearestFilter,
  RawShaderMaterial,
  RGBAFormat,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget
} from 'three';

const MIP_COUNT = 5;
const MIP_FACTOR = 1 / MIP_COUNT;

// Altered implementation of:
//   node_modules\three\examples\jsm\postprocessing\UnrealBloomPass.js
export class BloomMesh extends Mesh {
  public rtEmmisveSplit: WebGLRenderTarget;
  private rtBlurHorz: WebGLRenderTarget;
  private rtBlurVertList: WebGLRenderTarget[];
  private coefficients: number[][] = [];
  private matSeparable: RawShaderMaterial;
  private matComposite: RawShaderMaterial;

  public strength = 0.5;
  public radius = 1;
  public tintColors: Vector3[] = new Array(MIP_COUNT).fill(new Vector3(1, 1, 1));

  constructor() {
    const geometry = new BufferGeometry();

    // NOTE: Fullscreen triangle is slightly more performant (5%-10%) 
    //   than fullscreen qaud, and it avoids diagonal overshading
    //   https://github.com/mrdoob/three.js/pull/21358
    geometry.setAttribute('position', new Float32BufferAttribute([
      -1,  3, 0,
      -1, -1, 0,
       3, -1, 0,
    ], 3));
    // UV values will range from 0, 0 to 1, 1 in viewable rectangle
    geometry.setAttribute('uv', new Float32BufferAttribute([
      0, 2,
      0, 0,
      2, 0,
    ], 2));

    const material = new RawShaderMaterial({
      name: 'Bloom Mesh - Separable Blur',
      glslVersion: GLSL3,
      transparent: true,
      depthTest: false,
      uniforms: {
        tColor: { value: null },
        kernelRadius: { value: 1 },
        invSize: { value: null },
        dir: { value: null },
        coefficients: { value: [] }
      }
    });

    super(geometry, material);

    this.frustumCulled = false;
    
    this.matSeparable = material
    this.matComposite = new RawShaderMaterial({
      name: 'Bloom Mesh - Composite Blur',
      glslVersion: GLSL3,
      transparent: true,
      depthTest: false,
      uniforms: {
        tDiffuse: { value: null },
        tEmissive: { value: null },
        tBlurLayers: { value: null },
        strength: { value: 1.0 },
				radius: { value: 0.0 },
				tintColors: { value: this.tintColors },
      }
    });


    const load = async () => {
      //
      // SEPARABLE
      //
      this.matSeparable.vertexShader = /* glsl */`
precision mediump float;
precision highp int;

in vec3 position;
in vec2 uv;

uniform int kernelRadius;

out vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;
      this.matSeparable.fragmentShader = /* glsl */`
precision mediump float;
precision mediump sampler2D;
precision highp int;

in vec2 vUv;

uniform sampler2D tColor;
uniform int kernelRadius;
uniform vec2 invSize;
uniform vec2 dir;
uniform float coefficients[${MIP_COUNT}];

out vec4 fragColor;

void main() {
  float weightSum = coefficients[0];
  vec3 diffuseSum = texture(tColor, vUv).rgb * weightSum;
  for (int index = 1; index < kernelRadius; ++index) {
    float x = float(index);
    float w = coefficients[index];
    vec2 uvOffset = dir * invSize * x;
    vec3 sample1 = texture(tColor, vUv + uvOffset).rgb;
    vec3 sample2 = texture(tColor, vUv - uvOffset).rgb;
    diffuseSum += (sample1 + sample2) * w;
    weightSum += 2.0 * w;
  }
  fragColor = vec4(diffuseSum / weightSum, 1.0);
}
`;
      this.rtEmmisveSplit = new WebGLRenderTarget(
        RENDER_WiDTH,
        RENDER_HEIGHT,
        {
          count: 2,
          format: RGBAFormat,
          type: FloatType,
          minFilter: NearestFilter,
          magFilter: NearestFilter,
        },
      );

      this.rtBlurHorz = new WebGLRenderTarget(
        RENDER_WiDTH,
        RENDER_HEIGHT,
        {
          format: RGBAFormat,
          type: FloatType,
          minFilter: NearestFilter,
          magFilter: NearestFilter,
        },
      );
      this.rtBlurHorz.texture.needsUpdate = true;
      

      this.rtBlurVertList = [];
      for (let index = 0; index < MIP_COUNT; ++index) {
        const rt = new WebGLRenderTarget(
          RENDER_WiDTH,
          RENDER_HEIGHT,
          {
            format: RGBAFormat,
            type: FloatType,
            minFilter: NearestFilter,
            magFilter: NearestFilter,
          },
        );
        this.rtBlurVertList.push(rt);
        rt.texture.needsUpdate = true;
      }

      this.matSeparable.needsUpdate = true;


      //
      // COMPOSITE
      //
      const factors: number[] = [];
      const snippets: string[] = [];
      for (let index = 0; index < MIP_COUNT; ++index) {
        factors.push(1.0 - MIP_FACTOR * index);
        snippets.push(
          /* glsl */`lerpBloomFactor(factors[${index}]) * tintColors[${index}] * applyAlpha(texture(tBlurLayers[${index}], vUv))`
        );
      }
      const snippetColorSum = snippets.join(' + \n');
      this.matComposite.vertexShader = /* glsl */`
precision mediump float;

in vec3 position;
in vec2 uv;

out vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;
      this.matComposite.fragmentShader = /* glsl */`
precision mediump float;
precision mediump sampler2D;

in vec2 vUv;

const float factors[${MIP_COUNT}] = float[](${factors.map(x => x.toFixed(1)).join(', ')});

uniform sampler2D tDiffuse;
uniform sampler2D tEmissive;
uniform sampler2D tBlurLayers[${MIP_COUNT}];
uniform float strength;
uniform float radius;
uniform vec3 tintColors[${MIP_COUNT}];

out vec4 fragColor;

float lerpBloomFactor(const in float factor) {
  float mirrorFactor = ${1.0 + MIP_FACTOR} - factor;
  return mix(factor, mirrorFactor, radius);
}

vec3 applyAlpha(vec4 color) {
  return color.rgb * color.a;
}

void main() {
  vec4 diffuse = texture(tDiffuse, vUv);
  vec4 emission = texture(tEmissive, vUv);
  vec3 blur = ${snippetColorSum};
  blur = mix(strength * blur, emission.rgb, emission.a);
  
  fragColor.rgb = diffuse.rgb + blur;
  fragColor.a = diffuse.a;
}
`;
      this.matComposite.uniforms.tDiffuse.value = this.rtEmmisveSplit.textures[0];
      this.matComposite.uniforms.tEmissive.value = this.rtEmmisveSplit.textures[1];
      this.matComposite.uniforms.tBlurLayers.value = this.rtBlurVertList.map(x => x.texture);
      this.matComposite.needsUpdate = true;

      // Populate the coefficients list for each kernal radius we'll be using
      const maxKernalRadius = MIP_COUNT * 2 + 1;
      for (let kernelRadius = 3; kernelRadius <= maxKernalRadius; kernelRadius += 2) {
        const values: number[] = new Array(maxKernalRadius).fill(0);
        for (let index = 0; index < kernelRadius; ++index) {
          values[index] = 0.39894 * Math.exp(-0.5 * index * index / (kernelRadius * kernelRadius)) / kernelRadius;
        }
        this.coefficients.push(values);
      }
    }
    load();
  }

  public render = (
    renderer: WebGLRenderer,
    camera: Camera,
    rtWrite: WebGLRenderTarget,
  ) => {
    let resX = Math.round(RENDER_WiDTH * 0.5);
    let resY = Math.round(RENDER_HEIGHT * 0.5);

    this.material = this.matSeparable;
    this.matSeparable.uniforms.tColor.value = this.rtEmmisveSplit.textures[1];
    this.matSeparable.uniforms.invSize.value = Vec2(1 / resX, 1 / resY);
    renderer.setClearColor(0x000000, 1);
    for (let index = 0; index < MIP_COUNT; ++index) {
      this.matSeparable.uniforms.kernelRadius.value = (index + 1) * 2 + 1; // 3, 5, 7, etc
      this.matSeparable.uniforms.coefficients.value = this.coefficients[index];
      
      // Horizontal pass
      renderer.setRenderTarget(this.rtBlurHorz, 0);
      renderer.clearColor();
      this.matSeparable.uniforms.dir.value = Vec2(1, 0);
      renderer.render(this, camera);
      this.matSeparable.uniforms.tColor.value = this.rtBlurHorz.texture;

      // Vertical pass
      renderer.setRenderTarget(this.rtBlurVertList[index], 0);
      renderer.clearColor();
      this.matSeparable.uniforms.dir.value = Vec2(0, 1);
      renderer.render(this, camera);
      this.matSeparable.uniforms.tColor.value = this.rtBlurVertList[index].texture;

      // resX = Math.round(resX * 0.5);
      // resY = Math.round(resY * 0.5);
    }

    this.material = this.matComposite;
    this.matComposite.uniforms.strength.value = this.strength;
    this.matComposite.uniforms.radius.value = this.radius;
    this.matComposite.needsUpdate = true;
    renderer.setRenderTarget(rtWrite, 0);
    renderer.clearColor();
    renderer.render(this, camera);
  }
}

export const bloomMesh = new BloomMesh();
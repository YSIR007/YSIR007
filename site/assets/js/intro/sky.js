// 星云只在画布尺寸变化时生成。镜头移动时对这张远景做小幅视差采样。
export const skyVertex = `
attribute vec2 aCorner;
varying vec2 vUv;
void main() {
  vUv = .5 + .5 * aCorner;
  gl_Position = vec4(aCorner, 0., 1.);
}
`;

export const skyFragment = `
precision highp float;
uniform bool uBake;
uniform sampler2D uSky;
uniform vec4 uCamera;
uniform float uAspect;
varying vec2 vUv;

float hash(vec2 p) {
  vec3 a = fract(vec3(p.xyx) * vec3(.1031,.11369,.13787));
  a += dot(a, a.yzx + 31.32);
  return fract((a.x + a.y) * a.z);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f*f*(3. - 2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
             mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y);
}
float clouds(vec2 p) {
  float f = 0., amplitude = .51;
  for (int i = 0; i < 7; i++) {
    f += amplitude * noise(p);
    p = mat2(1.67, 1.25, -1.25, 1.67) * p + 15.65;
    amplitude *= .51;
  }
  return f;
}

vec3 night(vec2 uv) {
  float x = uv.x-.5, y = 1.-uv.y;
  float portrait = 1. - smoothstep(.52,1.23,uAspect);
  vec2 p = vec2(x*(1.62-.68*portrait) + .11*portrait, y*(1.+.77*portrait));
  float vapor = clouds(p*4.7 + 32.);
  float dust = clouds(p*11. + vec2(1.6, 2.9)*vapor);
  float fleck = clouds(p*39. + dust*2.);
  float lane = y-.12+.42*x-.54*x*x + .27*(vapor-.5) + .09*(dust-.5);
  float band = exp(-8.*abs(lane));
  float stream = exp(-29.*abs(lane + .045 + (dust-.5)*.19));
  float cloud = max(0., dust*1.58 + fleck*.74 + vapor*.48 - .97);
  float cut = 1.-.86*exp(-55.*abs(lane-.03+(fleck-.5)*.08));

  vec3 sky = vec3(.009,.019,.055) + vec3(.018,.032,.062)*vapor;
  vec3 tint = mix(vec3(.097,.30,.60), vec3(.39,.235,.51), smoothstep(.18,.68,vapor+.18*x));
  sky += tint * (band*.88 + stream*.74) * cloud * cut;
  sky += vec3(.29,.52,.76) * stream * cloud*cloud * fleck;
  sky += vec3(.075,.14,.26) * max(0., (vapor + dust - .82)) * (1.-smoothstep(.54,.93,y));
  // 远处星河汇入地平线，中央保留安静的暗部。
  float mist = exp(-8.*abs(y-.69+.46*x*x+.065*(vapor-.5)));
  sky += mix(vec3(.065,.19,.34), vec3(.19,.095,.25), smoothstep(-.3,.46,x)) * mist * (.33+dust);
  sky += vec3(.32,.154,.08) * exp(-length(vec2(8.*x, 32.*(y-.718)))) * (.4+fleck);
  sky += vec3(.095,.047,.019) * exp(-length(vec2(8.*x, 7.*(y-.415))));
  sky *= 1.-.50*smoothstep(.78,1.,y);
  return sky + (hash(gl_FragCoord.xy) - .5)*.013;
}

void main() {
  if (uBake) {
    gl_FragColor = vec4(night(vUv), 1.);
  } else {
    vec2 uv = .5 + (vUv-.5)*(.962 - .006*sin(uCamera.z*.12) - .24*uCamera.w*uCamera.w);
    uv += vec2(uCamera.x, -uCamera.y)*.008 + vec2(sin(.09*uCamera.z),cos(.13*uCamera.z))*.005;
    gl_FragColor = texture2D(uSky, uv);
  }
}
`;

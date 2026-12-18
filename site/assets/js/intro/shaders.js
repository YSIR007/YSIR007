export const vertex = `
precision highp float;
attribute vec3 aPoint;
attribute vec4 aSeed;
uniform float uLayer;
uniform bool uBloom;
uniform vec4 uView;
uniform vec3 uClock;
uniform vec3 uLook;
uniform vec2 uTrail[7];
uniform vec4 uOrbits[3];
varying vec4 vColor;
varying vec2 vDir;
varying float vTrail;
varying float vFlare;
varying vec2 vAngle;
varying float vBlur;

mat2 turn(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, s, -s, c);
}

// 到指针轨迹的最近向量和光照强度。逐段插值，快速划动也不会出现一串断点。
vec3 brush(vec2 pos, float reach) {
  vec3 touch = vec3(0.);
  if (uLook.z < .002) return touch;
  for (int i = 0; i < 6; i++) {
    vec2 edge = uTrail[i+1] - uTrail[i];
    vec2 d = pos - uTrail[i];
    float t = clamp(dot(d,edge) / max(1.,dot(edge,edge)), 0., 1.);
    d -= edge*t;
    float age = (float(i) + t) / 6.;
    float light = max(0., 1. - dot(d,d) / (reach*reach));
    light *= light * (1.-age);
    if (light > touch.z) touch = vec3(d, light);
  }
  touch.z *= uLook.z;
  return touch;
}

void main() {
  vec2 size = uView.xy;
  vec2 center = vec2(size.x * .5, uView.z);
  float unit = uView.w;
  float t = uClock.x;
  float leave = uClock.z;
  float phase = aSeed.x * 6.28318;
  float shimmer = .71 + .29 * sin(t * (1.1 + aSeed.z * 1.8) + phase);
  float scale = clamp(min(size.y, size.x*1.28) / 830., .72, 1.45);
  float reach = clamp(min(size.x,size.y)*.207, 92., 225.);
  vec3 brass = vec3(.98, .49, .175);
  vec3 gold = vec3(1., .73, .365);
  vec3 cream = vec3(1., .94, .79);
  vec3 ice = vec3(.5, .80, 1.);
  vec3 color;
  vec2 at;
  float radius, alpha;
  float spin = 0.;
  float response = 1.;
  vFlare = 0.;
  vBlur = 0.;
  // 镜头前行时会在星河中央缓缓转向，视线偏移对近景影响更大。
  float travel = t * .47;
  float swing = .24*sin(travel*.63) + uLook.x*.17;
  vec2 horizon = vec2(.5 + .018*sin(t*.28), .617 + .009*cos(t*.39)) * size;
  if (uLayer < .5) {
    float z = aPoint.z;
    if (aSeed.w < 1.5) {
      at = (aPoint.xy - vec2(0., .5)) * size * 1.065 + size * .5;
      at -= (uLook.xy * 9. + vec2(sin(t*.09), cos(t*.13))*6.) * (.62+z*.64);
      color = mix(ice, cream, aSeed.y);
      radius = (.82 + 1.7 * pow(z, 6.)) * scale;
      alpha = (.23 + .74*pow(aSeed.z, 4.)) * shimmer;
      if (aSeed.w < .5) {
        alpha *= .63;
        radius *= .76;
      } else if (aSeed.z > .982) {
        vFlare = 1.;
        radius = (13. + 25.*z*z) * scale;
        alpha = .5 + .45*shimmer;
      }
    } else {
      // 星点在三维空间内保持位置，越过镜头后从远平面淡入。
      float depth = .38 + mod(z*12.-travel, 12.);
      vec2 world = (aPoint.xy - vec2(0.,.51))*8.;
      world -= vec2(swing, uLook.y*.11);
      at = vec2(.5,.48)*size + world*size / depth;
      float close = 1.-smoothstep(.85,6.5,depth);
      radius = (1.2 + close*4. + aSeed.z*aSeed.z*2.2) * scale;
      alpha = (.18 + .73*aSeed.y) * shimmer * (1.-smoothstep(9.,12.38,depth));
      color = mix(ice,gold,step(.63,aSeed.x));
      if (aSeed.y > .9) {
        vFlare = 1.;
        radius *= 7.;
      }
      vBlur = 1.-smoothstep(1.5,3.25,depth);
      radius = mix(radius, (13. + 34.*close)*scale, vBlur);
      alpha *= (1.-.63*vBlur)*smoothstep(.42, 1.46, depth);
      response = (1.-smoothstep(9.,12.38,depth))*smoothstep(.42,1.46,depth);
    }
  } else if (uLayer < 1.5) {
    float depth = .6 + mod(aPoint.z*12.-travel, 12.);
    float lightDepth = smoothstep(1.,2.85,depth) * (1.-smoothstep(8.7,12.6,depth));
    float bend = .336*sin(aPoint.z*12.566) + .168*cos(aPoint.z*18.85);
    float x = aPoint.x;
    float wave = sin(x*2.6 + 18.85*aPoint.z) + .48*sin(4.8*x-31.416*aPoint.z);
    float slope = smoothstep(.26,2.02,abs(x));
    float bank = slope*(abs(x)*.97 + wave*.43 + .23*cos(x*2.45-t*.26));
    bool river = aSeed.w < .5;
    float y = 1.64 - bank + aPoint.y;
    if (river) y = 1.58 + .09*wave + aPoint.y;
    x += bend - swing + sin(phase+t*.55) * .013;
    y += .05*sin(t*.38) - uLook.y*.115;
    at = horizon + vec2(x,y)*size / depth;
    // 远处为小而密的星尘，中景的星芒展开，掠过镜头时散焦。
    float light = .5+.5*sin(wave*1.75 + 2.1*aPoint.x + aPoint.z*25.133 + t*.35);
    float warm = smoothstep(.56,.83, .31*aSeed.x + .54*light + .18*slope + .11*sign(x));
    vec3 blue = mix(vec3(.17,.32,.93), vec3(.28,.91,1.), aSeed.x);
    color = mix(blue, mix(brass,cream,aSeed.y),warm);
    float shine = pow(aSeed.y,5.);
    radius = (.89 + shine*1.65) * clamp(8.2/depth,.82,3.8) * scale;
    alpha = (.29+.55*shine) * (.43+.57*light) * (.6+.4*shimmer);
    if (river) {
      color = mix(vec3(.39,.72,1.),gold, smoothstep(.27,.86, light+.4*aSeed.z));
      alpha *= .41 + .69*smoothstep(.2,.98,abs(wave));
      radius *= .79;
    } else if (aSeed.w > 1.5) {
      vFlare = 2.;
      radius = (9. + 24.*shine) * scale * 7.9/depth;
      alpha = (.34+.65*light)*(.44+.56*shimmer);
      spin = phase*.43 + .15*sin(phase+t*.71);
      color = mix(color, vec3(.96,.9,1.),.17);
      vBlur = 1.-smoothstep(2.7,4.75,depth);
      radius *= 1. + .72*vBlur;
      alpha *= 1. - .57*vBlur;
    }
    alpha *= lightDepth;
    // 星河中央的点密度远大于两侧，限制同一片区域叠加的高光，保留每颗星的轮廓。
    response = lightDepth * (river ? .26 : mix(.43,.88,smoothstep(.45,2.48,abs(aPoint.x))));
  } else if (uLayer < 3.5) {
    float yaw = .11 * sin(t*.54) + uLook.x * .29;
    float pitch = -.055 * cos(t*.46) - uLook.y * .17;
    vec3 p;
    if (uLayer < 2.5) {
      float kind = aSeed.w;
      float rim = step(.5, kind) * (1. - step(1.5, kind));
      float dust = step(1.5, kind);
      float begin = .49 * aSeed.z + .11 * (aPoint.y + .5);
      float scatter = 1. - smoothstep(begin, begin + 1.12, t);
      p = aPoint;
      float swirl = phase + scatter * 2.35;
      p.xy += vec2(cos(swirl), sin(swirl)) * scatter * (.28 + 1.75 * aSeed.y);
      p.z += scatter * (aSeed.z - .63) * 2.2;
      p.xy += dust * vec2(cos(t*.57 + phase), sin(t*.7 + phase)) * (.003 + .012*aSeed.y);
      float band = .5 + .5 * sin(p.x * 12. + p.y * 8.5 + p.z * 40. - t*.73);
      color = mix(brass, cream, clamp(band*.68 + rim*.35 + p.z*4. + aSeed.y*.27, 0., 1.));
      radius = (1.05 + 1.5 * aSeed.y*aSeed.y + .42*dust) * clamp(unit / 232., .68, 1.5);
      alpha = (.53 + .42*shimmer) * (.6 + .56*band) * (1.-.65*scatter);
      alpha *= kind > 2.5 ? .58 : (kind > 1.5 ? .76 : 1.);
      vFlare = step(3.5, kind);
      radius *= 1. + 14.*vFlare;
      p.y += .012*sin(t*.85);
    } else {
      // 星轨前半圈较亮，后半圈从字形背面掠过。反向的冰蓝轨道与两道暖金色错开。
      int orbit = int(aSeed.w);
      vec4 path = uOrbits[orbit];
      float angle = path.w + aPoint.x;
      float front = sin(angle);
      p = vec3((path.x + aPoint.y)*cos(angle), path.y*front + aPoint.z, .42*front);
      p.xy = turn(path.z) * p.xy;
      float tail = exp(-5.5*abs(aPoint.x));
      float lit = smoothstep(.43, 1.58, t - .19*aSeed.w);
      float depth = .72 + .28*front;
      depth *= 1. - .88*(1.-smoothstep(.08,.32,abs(p.x)))*(1.-smoothstep(-.6,.05,front));
      color = mix(orbit == 1 ? ice : brass, cream, .21 + .63*aSeed.y + .15*tail);
      radius = (.84 + pow(aSeed.y, 4.)*1.55 + .43*tail)*scale;
      alpha = (.39 + .41*shimmer + .18*tail)*depth*lit;
      if (orbit != 0) alpha *= .79;
      if (aPoint.x == 0.) {
        vFlare = 1.;
        radius = (orbit == 0 ? 41. : 31.)*scale;
        alpha = lit*(.66+.34*depth);
      }
    }
    p.xz = turn(yaw) * p.xz;
    p.yz = turn(pitch) * p.yz;
    p.xy += uLook.xy * .020;
    at = center + unit * p.xy * 3.6 / (3.6 - p.z);
  } else {
    // 沿着手势散开的细碎流星，手停下时缩成小范围的闪烁。
    float age = fract(aPoint.x + t*(.49+.22*aSeed.y));
    float id = age*5.99;
    int i = int(id);
    vec2 origin = mix(uTrail[i],uTrail[i+1],fract(id));
    float drift = min(length(uTrail[0]-uTrail[6]) / reach, 1.);
    at = origin + vec2(aPoint.y, aPoint.z)*reach*(.028+.4*age)*(.49+.78*drift);
    at.y -= age*age*reach*.27;
    color = mix(ice,cream,aSeed.y);
    radius = scale*(.65 + aSeed.y*1.87);
    alpha = uLook.z*(.32+.64*drift)*shimmer*sin(age*3.14159);
    if (aSeed.z > .968) {
      vFlare = 1.;
      radius *= 12.;
    }
  }

  if (uLayer < 3.5 && uLook.z > .002) {
    bool emblem = uLayer > 1.5;
    vec3 touch = brush(at, reach * (emblem ? .54 : .71 + .4*aSeed.x));
    float power = touch.z * (1.-smoothstep(0.,.37,leave));
    // 让粒子被局部拨开并绕指尖转动，标志只散开轮廓附近的细节。
    vec2 normal = touch.xy / max(length(touch.xy), .23*reach);
    float dust = uLayer < 2.5 ? step(1.5,aSeed.w) : 0.;
    float force = emblem ? (.035 + .16*dust) : .011 + .18*aSeed.y*aSeed.y;
    at += (normal + vec2(-normal.y,normal.x)*.65) * reach * force * power;
    if (!emblem) {
      float open = power * (.63+.7*aSeed.z) * response;
      color = mix(color, mix(vec3(.31,.86,1.),vec3(1.,.64,.26),aSeed.x), power*.83);
      alpha += open*(.44+.19*shimmer);
      if (vFlare < .5 && aSeed.z > .90 && power > .006) {
        vFlare = 2.;
        radius += (22.+21.*aSeed.y)*scale*power*response;
      } else {
        radius *= 1. + 1.58*open;
      }
      spin += power * 1.14;
    } else {
      color = mix(color, cream, power*.7);
      alpha *= 1. + power*.45;
    }
  }

  vec2 offset = at - center;
  float speed = leave * leave * (1.42 + aSeed.z * 1.72);
  offset /= max(.045, 1. - speed);
  vDir = normalize(offset + vec2(.001));
  vAngle = vec2(cos(spin),sin(spin));
  vTrail = 1. + min(16.,speed * speed * 12.);
  if (vFlare < .5) radius *= vTrail * (1. + min(speed,1.)*.8);
  if (uBloom) {
    radius = min(radius * 6.4, 26.);
    alpha *= .043 * (1.-smoothstep(.04,.25,leave));
    color = mix(color, vec3(1., .405, .095), .74);
    vFlare = -1.;
  }
  gl_Position = vec4(((center + offset) / size * 2. - 1.) * vec2(1., -1.), 0., 1.);
  gl_PointSize = max(1., min(radius,118.) * uClock.y);
  vColor = vec4(color, min(1., alpha));
}
`;

export const fragment = `
precision mediump float;
varying vec4 vColor;
varying vec2 vDir;
varying float vTrail;
varying float vFlare;
varying vec2 vAngle;
varying float vBlur;
void main() {
  vec2 p = gl_PointCoord * 2. - 1.;
  float r2 = dot(p,p);
  float glow;
  if (vFlare < 0.) {
    glow = exp(-6.*r2);
  } else if (vFlare > .5) {
    vec2 q = abs(vec2(dot(p,vAngle),dot(p,vec2(-vAngle.y,vAngle.x))));
    float r = sqrt(r2);
    float rays = exp(-min(q.x,q.y)*56.) * (1.-smoothstep(0.,1.,r));
    if (vFlare > 1.5) {
      rays += .59*exp(-abs(q.x-q.y)*35.) * (1.-smoothstep(0.,.54,r));
    }
    glow = .74*rays + .36*exp(-r*5.) + 1.45*exp(-r2*104.);
  } else {
    float across = dot(p, vec2(-vDir.y, vDir.x)) * vTrail;
    vec2 uv = vec2(dot(p, vDir), across);
    glow = 1. - smoothstep(.06, 1., dot(uv, uv));
  }
  if (vBlur > 0.) glow = mix(glow, .24*exp(-4.*r2) + .28*(1.-smoothstep(.02,.39,r2)),vBlur);
  gl_FragColor = vec4(vColor.rgb, vColor.a * glow);
}
`;

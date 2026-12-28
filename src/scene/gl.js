/* eslint-disable no-mixed-operators, max-len, object-curly-newline */
import { STRIDE } from './boxes';
import { GROUND } from './world';

const VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec3 a_corner;
layout(location=1) in vec3 a_normal;
layout(location=2) in vec3 i_position;
layout(location=3) in vec3 i_half;
layout(location=4) in vec4 i_rotation;
layout(location=5) in vec4 i_colour;
layout(location=6) in vec2 i_stop;
uniform mat4 u_camera;
uniform float u_turn, u_radius, u_time, u_poke;
uniform float u_built[${GROUND + 1}];
uniform vec3 u_eye, u_ray;
out vec3 v_normal, v_world;
out vec4 v_colour;

vec3 spin(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }

void main() {
  float order = i_stop.y;
  float built = clamp(u_built[int(i_stop.x + 0.5)] * 1.7 - order * 0.7, 0.0, 1.0);
  float left = 1.0 - built;
  float size = 1.0 - left * left * left + sin(built * 3.1416) * 0.14;
  float fly = left * left;

  // Unbuilt blocks hang above their place, turned and small
  vec3 centre = i_position;
  vec2 up = normalize(centre.xy);
  centre.xy += up * fly * (2.5 + 5.0 * fract(order * 7.31));
  centre.z += fly * (fract(order * 13.7) - 0.5) * 7.0;
  float tumble = fly * 5.0;
  vec4 loose = vec4(normalize(vec3(fract(order * 3.1), fract(order * 5.7), 0.4) - 0.5) * sin(tumble * 0.5), cos(tumble * 0.5));

  // Negative glow marks water
  if (i_colour.a < 0.0) centre.xy += up * sin(u_time * 1.3 + centre.x * 0.9 + centre.z * 1.4) * 0.09;

  float c = cos(u_turn), s = sin(u_turn);
  mat2 turn = mat2(c, s, -s, c);
  vec3 middle = vec3(turn * centre.xy, centre.z);
  middle.y -= u_radius;

  // Blocks lean away from the pointer; the ground and the walker do not
  if (i_stop.x < ${GROUND}.0 - 0.5 && u_poke > 0.001) {
    vec3 away = middle - (u_eye + u_ray * dot(middle - u_eye, u_ray));
    float reach = length(away);
    middle += away / max(reach, 0.001) * smoothstep(1.7, 0.0, reach) * 0.85 * u_poke;
  }

  vec3 h = i_half * size;
  float bevel = min(0.075, min(h.x, min(h.y, h.z)) * 0.5);
  vec3 local = a_corner * (h - bevel) + a_normal * bevel;
  local = spin(i_rotation, spin(loose, local));
  vec3 normal = spin(i_rotation, spin(loose, a_normal));
  local.xy = turn * local.xy;
  normal.xy = turn * normal.xy;

  v_world = middle + local;
  v_normal = normal;
  v_colour = i_colour;
  gl_Position = u_camera * vec4(v_world, 1.0);
}`;

const DEPTH_FRAGMENT = `#version 300 es
precision mediump float;
void main() {}`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 v_normal, v_world;
in vec4 v_colour;
uniform sampler2DShadow u_shadow;
uniform mat4 u_light;
uniform vec3 u_sun, u_eye, u_haze, u_fire;
uniform float u_night, u_flame;
out vec4 colour;

float lit(vec3 n) {
  vec4 p = u_light * vec4(v_world + n * 0.06, 1.0);
  vec3 at = p.xyz * 0.5 + 0.5;
  if (at.x < 0.0 || at.x > 1.0 || at.y < 0.0 || at.y > 1.0 || at.z > 1.0) return 1.0;
  float sum = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 o = vec2(float(i & 1) - 0.5, float(i >> 1) - 0.5) * 1.6 / 1024.0;
    sum += texture(u_shadow, vec3(at.xy + o, at.z - 0.0012));
  }
  return sum * 0.25;
}

void main() {
  vec3 n = normalize(v_normal);
  vec3 base = v_colour.rgb;
  float sun = max(dot(n, u_sun), 0.0) * lit(n);
  vec3 sunColour = mix(vec3(1.95, 1.72, 1.42), vec3(0.24, 0.32, 0.5), u_night);
  vec3 sky = mix(vec3(0.42, 0.56, 0.72), vec3(0.1, 0.14, 0.24), u_night);
  vec3 ground = mix(vec3(0.2, 0.19, 0.17), vec3(0.05, 0.05, 0.07), u_night);
  vec3 light = sunColour * sun + mix(ground, sky, n.y * 0.5 + 0.5);

  vec3 toFire = u_fire - v_world;
  float d2 = dot(toFire, toFire);
  light += vec3(2.6, 1.05, 0.32) * u_flame * max(dot(n, normalize(toFire)) * 0.7 + 0.3, 0.0) * 5.0 / (d2 + 3.0);

  vec3 eye = normalize(u_eye - v_world);
  float rim = pow(1.0 - max(dot(n, eye), 0.0), 3.0);
  float shine = pow(max(dot(n, normalize(u_sun + eye)), 0.0), v_colour.a < 0.0 ? 60.0 : 24.0);
  vec3 c = base * light + sky * rim * 0.16 + sunColour * shine * sun * (v_colour.a < 0.0 ? 0.55 : 0.07);
  c = mix(c, base * 2.1, clamp(v_colour.a, 0.0, 1.0));

  // Aerial perspective: things further back take the colour of the page
  float haze = smoothstep(-5.0, -17.0, v_world.z) * 0.86;
  c = mix(c, u_haze, haze);
  c = c / (1.0 + max(max(c.r, max(c.g, c.b)) - 0.85, 0.0) * 0.6);
  colour = vec4(pow(c, vec3(1.0 / 2.2)), 1.0);
}`;

// A unit cube with bevelled edges: 24 corners, and the faces, edge strips and
// corner triangles between them. Interpolated normals make the edges read round.
const roundedCube = () => {
  const vertices = [];
  const at = {};
  [-1, 1].forEach((x) => [-1, 1].forEach((y) => [-1, 1].forEach((z) => {
    [[x, 0, 0], [0, y, 0], [0, 0, z]].forEach((n, axis) => {
      at[`${x},${y},${z},${axis}`] = vertices.length / 6;
      vertices.push(x, y, z, ...n);
    });
  })));
  const index = [];
  const corner = (id) => vertices.slice(id * 6, id * 6 + 6);
  const triangle = (a, b, c) => {
    const [p, q, r] = [a, b, c].map((id) => {
      const v = corner(id);
      return [v[0] + v[3] * 0.2, v[1] + v[4] * 0.2, v[2] + v[5] * 0.2];
    });
    const u = q.map((value, i) => value - p[i]);
    const w = r.map((value, i) => value - p[i]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const outward = n[0] * (p[0] + q[0] + r[0]) + n[1] * (p[1] + q[1] + r[1]) + n[2] * (p[2] + q[2] + r[2]) > 0;
    index.push(a, outward ? b : c, outward ? c : b);
  };
  const quad = (a, b, c, d) => { triangle(a, b, c); triangle(a, c, d); };
  const id = (point, axis) => at[`${point.join(',')},${axis}`];
  [0, 1, 2].forEach((axis) => {
    const [u, v] = [0, 1, 2].filter((other) => other !== axis);
    const point = (a, b, c) => { const p = []; p[axis] = a; p[u] = b; p[v] = c; return p; };
    [-1, 1].forEach((side) => {
      quad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([b, c]) => id(point(side, b, c), axis)));
      // Edge along `axis` between the u and v faces
      [-1, 1].forEach((other) => {
        quad(
          id(point(-1, side, other), u), id(point(1, side, other), u),
          id(point(1, side, other), v), id(point(-1, side, other), v),
        );
      });
    });
  });
  [-1, 1].forEach((x) => [-1, 1].forEach((y) => [-1, 1].forEach((z) => {
    triangle(id([x, y, z], 0), id([x, y, z], 1), id([x, y, z], 2));
  })));
  return { vertices: new Float32Array(vertices), index: new Uint16Array(index) };
};

const build = (gl, vertex, fragment) => {
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getAttachedShaders(program).map((s) => gl.getShaderInfoLog(s)).join('\n');
    throw new Error(`Scene shader: ${gl.getProgramInfoLog(program)}\n${log}`);
  }
  const places = {};
  const total = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < total; i += 1) {
    const { name } = gl.getActiveUniform(program, i);
    places[name.replace('[0]', '')] = gl.getUniformLocation(program, name);
  }
  return { program, places };
};

const SHADOW = 1024;
const LAYOUT = [[2, 3, 0], [3, 3, 3], [4, 4, 6], [5, 4, 10], [6, 2, 14]];

const createRenderer = (canvas) => {
  const gl = canvas.getContext('webgl2', {
    alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power',
  });
  if (!gl) return null;

  const main = build(gl, VERTEX, FRAGMENT);
  const depth = build(gl, VERTEX, DEPTH_FRAGMENT);
  const cube = roundedCube();

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, cube.vertices, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, cube.index, gl.STATIC_DRAW);
  LAYOUT.forEach(([place]) => {
    gl.enableVertexAttribArray(place);
    gl.vertexAttribDivisor(place, 1);
  });

  const shadowMap = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, shadowMap);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const shadowTarget = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowTarget);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowMap, 0);
  gl.drawBuffers([gl.NONE]);

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);

  const still = gl.createBuffer();
  const moving = gl.createBuffer();
  let movingData = new Float32Array(0);
  let movingCount = 0;

  const draw = (buffer, first, count) => {
    if (count <= 0) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    LAYOUT.forEach(([place, size, offset]) => {
      gl.vertexAttribPointer(place, size, gl.FLOAT, false, STRIDE * 4, (first * STRIDE + offset) * 4);
    });
    gl.drawElementsInstanced(gl.TRIANGLES, cube.index.length, gl.UNSIGNED_SHORT, 0, count);
  };

  const pass = ({ program, places }, camera, frame) => {
    gl.useProgram(program);
    gl.uniformMatrix4fv(places.u_camera, false, camera);
    gl.uniform1f(places.u_turn, frame.turn);
    gl.uniform1f(places.u_radius, frame.radius);
    gl.uniform1f(places.u_time, frame.time);
    gl.uniform1f(places.u_poke, frame.poke);
    gl.uniform1fv(places.u_built, frame.built);
    gl.uniform3fv(places.u_eye, frame.eye);
    gl.uniform3fv(places.u_ray, frame.ray);
  };

  const things = (ranges) => {
    ranges.forEach(([first, count]) => draw(still, first, count));
    draw(moving, 0, movingCount);
  };

  return {
    gl,
    setStill(data) {
      gl.bindBuffer(gl.ARRAY_BUFFER, still);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    },
    setMoving(data) {
      if (movingData.length < data.length) movingData = new Float32Array(data.length * 2);
      movingData.set(data);
      movingCount = data.length / STRIDE;
      gl.bindBuffer(gl.ARRAY_BUFFER, moving);
      gl.bufferData(gl.ARRAY_BUFFER, movingData, gl.DYNAMIC_DRAW);
    },
    render(frame, ranges) {
      gl.bindVertexArray(vao);

      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowTarget);
      gl.viewport(0, 0, SHADOW, SHADOW);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.5, 2);
      pass(depth, frame.light, frame);
      things(ranges);
      gl.disable(gl.POLYGON_OFFSET_FILL);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      // eslint-disable-next-line no-bitwise
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      pass(main, frame.camera, frame);
      gl.bindTexture(gl.TEXTURE_2D, shadowMap);
      const { places } = main;
      gl.uniform1i(places.u_shadow, 0);
      gl.uniformMatrix4fv(places.u_light, false, frame.light);
      gl.uniform3fv(places.u_sun, frame.sun);
      gl.uniform3fv(places.u_haze, frame.haze);
      gl.uniform3fv(places.u_fire, frame.fire);
      gl.uniform1f(places.u_flame, frame.flame);
      gl.uniform1f(places.u_night, frame.night);
      things(ranges);
    },
    destroy() {
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    },
  };
};

export default createRenderer;

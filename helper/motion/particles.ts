import { clamp } from './effects';
import { FRAGMENT, KIND, MAX_COLORS, MAX_NODES, VERTEX } from './shaders';
import {
  faceShape,
  fill,
  seedsFor,
  type Shape,
  textShape,
  traceShape
} from './shapes';

type Kind = keyof typeof KIND;
/** From where to where on the page (in pixels scrolled) a shape stands still. */
export type Stop = [from: number, to: number];

interface Scene {
  kind: Kind;
  element: HTMLElement;
  buffer: WebGLBuffer;
}

export interface Frame {
  /** Where the page stands, trailing the scroll a little. */
  y: number;
  seconds: number;
  /** How much of the career has been played. */
  played: number;
  pointer: { x: number; y: number; on: number; energy: number };
  pulse: { x: number; y: number; age: number };
}

/** Which shape the page has reached, and how far the way there is done. */
export function stageAt(stops: Stop[], y: number) {
  const reached = stops.findIndex(([, to]) => y <= to);
  const to = reached < 0 ? stops.length - 1 : reached;
  if (to === 0) return { to, progress: 1 };
  const left = stops[to - 1][1];
  return { to, progress: clamp((y - left) / Math.max(1, stops[to][0] - left)) };
}

const INKS = {
  light: [0.05, 0.13, 0.29, 0.1, 0.39, 0.86, 0.37, 0.64, 0.98],
  dark: [0.93, 0.97, 1, 0.42, 0.68, 1, 0.62, 0.82, 1]
};

const colorOf = (element: Element) =>
  getComputedStyle(element)
    .backgroundColor.match(/[\d.]+/g)!
    .slice(0, 3)
    .map(value => Number(value) / 255);

function program(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT]
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`Particles: ${gl.getProgramInfoLog(program)}`);
  }
  return program;
}

/**
 * The particles behind the page: the portrait, the trace, a sea, the line
 * through the roles, a ring, dust and the last heading, in this order. Answers
 * null where the browser cannot draw them.
 */
export async function particles(
  host: HTMLElement,
  { still, signal }: { still: boolean; signal: AbortSignal }
) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false });
  if (!gl) return null;

  const root = document.documentElement;
  const small = innerWidth < 768;
  const total = small ? 30_000 : 68_000;
  // shortcut: fewer particles when frames are late, which a phone's low power
  // mode also looks like; read the display's rate first if that ever shows.
  let drawn = total;
  let late = 0;

  const find = (kind: Kind) =>
    document.querySelector<HTMLElement>(`[data-shape=${kind}]`)!;
  const image = find('face').querySelector('img')!;
  const heading = find('text');
  const font = getComputedStyle(heading);
  await Promise.all([
    image.decode(),
    document.fonts.load(`${font.fontWeight} 80px ${font.fontFamily}`)
  ]);
  if (signal.aborted) return null;

  const used = program(gl);
  gl.useProgram(used);
  const at = Object.fromEntries(
    [
      ...['screen', 'look', 'density', 'time', 'progress', 'played', 'dark'],
      ...['moving', 'kindA', 'kindB', 'boxA', 'boxB', 'pointer', 'pulse'],
      ...['inks', 'colors', 'nodes', 'nodeColors', 'cover']
    ].map(name => [name, gl.getUniformLocation(used, name)])
  );
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const upload = (shape: Shape, buffer = gl.createBuffer()) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, shape, gl.STATIC_DRAW);
    return buffer;
  };
  const read = (location: number, buffer: WebGLBuffer) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 4, gl.FLOAT, false, 0, 0);
  };

  const seeds = seedsFor(total);
  read(2, upload(seeds));
  const nodeElements = [
    ...document.querySelectorAll<HTMLElement>('[data-node]')
  ].slice(0, MAX_NODES);
  const spots = upload(new Float32Array(seeds.length));
  const sea = upload(fill(seeds, (a, b) => [a * 2 - 1, b, 0, 0]));
  const scenes: Scene[] = [
    {
      kind: 'face',
      element: find('face'),
      buffer: upload(faceShape(image, seeds))
    },
    { kind: 'trace', element: find('trace'), buffer: gl.createBuffer() },
    { kind: 'sea', element: find('sea'), buffer: sea },
    {
      kind: 'spine',
      element: find('spine'),
      buffer: upload(
        fill(seeds, (a, b, _, i) =>
          i % 6
            ? [0, 0, 0, 0]
            : [1, (i / 6) % nodeElements.length, a * 6.283, 5 + 15 * b ** 0.5]
        )
      )
    },
    { kind: 'ring', element: find('ring'), buffer: spots },
    { kind: 'dust', element: root, buffer: spots },
    { kind: 'text', element: heading, buffer: gl.createBuffer() }
  ];
  /** Where they come from when the page opens. */
  const opening: Scene = { kind: 'sea', element: find('face'), buffer: sea };

  const bars = () => {
    const plot = find('trace').getBoundingClientRect();
    const colors: string[] = [];
    const elements = [
      ...find('trace').querySelectorAll<HTMLElement>('.trace-bar')
    ];
    return {
      colors,
      list: elements.map(element => {
        const box = element.getBoundingClientRect();
        const point = element.classList.contains('trace-point');
        const color = colorOf(element).join();
        if (!point && !colors.includes(color)) colors.push(color);
        return {
          from: Number(element.dataset.from) / 100,
          to: Number(element.dataset.to) / 100,
          y: (box.top + box.height / 2 - plot.top) / plot.height,
          color: point ? 0 : Math.min(colors.indexOf(color) + 1, MAX_COLORS)
        };
      })
    };
  };

  let width = 0;
  let height = 0;
  let density = 1;
  let shaped = '';
  let stops: Stop[] = [];
  const nodes = new Float32Array(MAX_NODES);

  const measure = () => {
    width = innerWidth;
    height = innerHeight;
    density = Math.min(devicePixelRatio, 2);
    canvas.width = width * density;
    canvas.height = height * density;
    gl.viewport(0, 0, canvas.width, canvas.height);

    const span = (selector: string) => {
      const box = document.querySelector(selector)!.getBoundingClientRect();
      return { top: box.top + scrollY, bottom: box.bottom + scrollY };
    };
    const line = span('[data-shape=spine]');
    nodeElements.forEach((node, i) => {
      const box = node.getBoundingClientRect();
      nodes[i] = box.top + box.height / 2 + scrollY - line.top;
    });

    const trace = span('.career');
    const about = span('#about');
    const scene = span('[data-shape=ring]');
    const end = root.scrollHeight - height;
    stops = [
      [-1, height * 0.16],
      [trace.top - height * 0.02, trace.bottom - height * (still ? 0.5 : 0.97)],
      [about.top - height * 0.3, about.bottom - height * 0.8],
      [line.top - height * 0.5, line.bottom - height * 0.72],
      [scene.top - height * 0.42, scene.bottom - height * 0.42],
      [
        span('#blog').top - height * 0.35,
        span('#skills').bottom - height * 0.75
      ],
      [
        Math.min(span('[data-shape=text]').top - height * 0.5, end - 60),
        Infinity
      ]
    ];
    for (let i = 1; i < stops.length; i++) {
      stops[i][0] = Math.max(stops[i][0], stops[i - 1][1] + 1);
      stops[i][1] = Math.max(stops[i][1], stops[i][0]);
    }

    // On a phone the bars of the browser come and go with the scroll.
    const size = small ? `${width}` : `${width}x${height}`;
    if (size === shaped) return;
    shaped = size;
    upload(traceShape(bars().list, seeds), scenes[1].buffer);
    upload(textShape(heading, seeds), scenes[6].buffer);
  };

  let dark = false;
  const paint = () => {
    dark = root.classList.contains('dark');
    gl.uniform3fv(at.inks, dark ? INKS.dark : INKS.light);
    gl.uniform1f(at.dark, Number(dark));
    gl.uniform1f(at.cover, dark ? 0.35 : 1);
    const colors = bars().colors.flatMap(color => color.split(',').map(Number));
    if (colors.length) {
      gl.uniform3fv(at.colors, colors.slice(0, MAX_COLORS * 3));
    }
    if (nodeElements.length) {
      gl.uniform3fv(at.nodeColors, nodeElements.flatMap(colorOf));
    }
  };

  host.appendChild(canvas);
  root.dataset.particles = still ? 'still' : 'on';
  measure();
  paint();
  const sizes = new ResizeObserver(measure);
  sizes.observe(document.body);
  addEventListener('resize', measure, { signal });
  const theme = new MutationObserver(paint);
  theme.observe(root, { attributes: true, attributeFilter: ['class'] });
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      root.dataset.particles = 'off';
      canvas.remove();
    },
    { signal }
  );

  const look = { x: 0, y: 0 };
  let stirred = 0;
  let time = 0;
  let age = 0;

  const boxOf = ({ kind, element }: Scene) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return kind === 'dust' ? [0, y, 0, 0] : [x, y, width, height];
  };

  return {
    draw({ y, seconds, played, pointer, pulse }: Frame) {
      age += seconds;
      if (!still) time += seconds;
      if (age > 1) late = Math.max(0, late + (seconds > 0.024 ? 1 : -0.5));
      if (late > 45 && drawn > total / 2) {
        drawn = Math.round(drawn * 0.8);
        late = 0;
      }

      const { to, progress } = stageAt(stops, y);
      const target = scenes[to];
      const origin = to ? scenes[to - 1] : opening;
      const opened = still ? 1 : 1 - (1 - clamp((age - 0.25) / 2.3)) ** 2;
      const done = to ? progress : opened;

      stirred += (pointer.on * pointer.energy - stirred) * 0.12;
      look.x += (pointer.on * (pointer.x / width - 0.5) * 2 - look.x) * 0.06;
      look.y += (pointer.on * (pointer.y / height - 0.5) * 2 - look.y) * 0.06;

      gl.clear(gl.COLOR_BUFFER_BIT);
      read(0, origin.buffer);
      read(1, target.buffer);
      gl.uniform2f(at.screen, width, height);
      gl.uniform2f(at.look, still ? 0 : look.x, still ? 0 : look.y);
      gl.uniform1f(at.density, density);
      gl.uniform1f(at.time, time);
      gl.uniform1f(at.progress, still ? Math.round(done) : done);
      gl.uniform1f(at.played, played);
      gl.uniform1f(at.moving, Number(!still));
      gl.uniform1i(at.kindA, KIND[origin.kind]);
      gl.uniform1i(at.kindB, KIND[target.kind]);
      gl.uniform4fv(at.boxA, boxOf(origin));
      gl.uniform4fv(at.boxB, boxOf(target));
      gl.uniform3f(at.pointer, pointer.x, pointer.y, still ? 0 : stirred);
      gl.uniform3f(
        at.pulse,
        pulse.x,
        pulse.y,
        still || pulse.age > 3 ? 0 : pulse.age
      );
      gl.uniform1fv(at.nodes, nodes);
      gl.drawArrays(gl.POINTS, 0, drawn);
    },
    stop() {
      sizes.disconnect();
      theme.disconnect();
      canvas.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      delete root.dataset.particles;
    }
  };
}

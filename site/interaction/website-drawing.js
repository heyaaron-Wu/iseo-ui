/* Website RC1: SVG drawing from the existing display and input contracts. */
(() => {
  'use strict';

  const pair = ([x, y]) => `${x},${y}`;
  const segment = (start, end) => `M${pair(start)} L${pair(end)}`;

  function putPoint(circle, [x, y]) {
    circle.setAttribute('cx', x);
    circle.setAttribute('cy', y);
  }

  function cubic(first, second, t) {
    const mix = (start, end) => start + t * (end - start);
    const a = mix(0, first);
    const b = mix(first, second);
    const c = mix(second, 1);
    return mix(mix(a, b), mix(b, c));
  }

  function bezierSamples([x1, y1, x2, y2]) {
    return Array.from({length: 121}, (_, index) => {
      const time = index / 120;
      if (index === 0 || index === 120) return time;
      let low = 0;
      let high = 1;
      for (let step = 0; step < 32; step += 1) {
        const middle = (low + high) / 2;
        if (cubic(x1, x2, middle) < time) low = middle;
        else high = middle;
      }
      return cubic(y1, y2, (low + high) / 2);
    });
  }

  function drawResponse(svg, samples) {
    const minimum = Math.min(-0.1, ...samples);
    const maximum = Math.max(1.1, ...samples);
    const y = value => 15 + (maximum - value) * 115 / (maximum - minimum);
    const guides = [0, 1].map(value => segment([12, y(value)], [308, y(value)]));
    svg.querySelector('#gridlines').setAttribute('d', guides.join(' '));
    for (const value of [0, 1]) svg.querySelector(`#axis${value}`).setAttribute('y', y(value) - 3);
    const coordinates = samples.map((value, index) => pair([12 + 296 * index / 120, y(value)]));
    svg.querySelector('#line').setAttribute('points', coordinates.join(' '));
  }

  const plotPoint = (time, output) => [40 + 280 * time, 202 - 94 * output];

  function make(document, name, attributes) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [attribute, value] of Object.entries(attributes)) node.setAttribute(attribute, value);
    return node;
  }

  function mark(document, geometry, opacity, value, [x, y], align) {
    const line = make(document, 'line', {...geometry, stroke: 'currentColor', opacity});
    const label = make(document, 'text', {x, y, 'text-anchor': align, class: 'axis'});
    label.textContent = value;
    return [line, label];
  }

  function setupPlot(svg) {
    const nodes = [];
    for (const value of [-1, 0, 0.5, 1, 2]) {
      const [, y] = plotPoint(0, value);
      nodes.push(...mark(svg.ownerDocument, {x1: 40, y1: y, x2: 320, y2: y}, '.13', value, [32, y + 3], 'end'));
    }
    for (const time of [0, 0.25, 0.5, 0.75, 1]) {
      const [x] = plotPoint(time, 0);
      nodes.push(...mark(svg.ownerDocument, {x1: x, y1: 14, x2: x, y2: 296}, '.1', time, [x, 309], 'middle'));
    }
    svg.querySelector('#gridlines').replaceChildren(...nodes);
    svg.querySelector('#linear').setAttribute('d', segment(plotPoint(0, 0), plotPoint(1, 1)));
  }

  function drawCurve(svg, [x1, y1, x2, y2]) {
    const start = plotPoint(0, 0);
    const end = plotPoint(1, 1);
    const first = plotPoint(x1, y1);
    const second = plotPoint(x2, y2);
    svg.querySelector('#curve').setAttribute('d', `M${pair(start)} C${[first, second, end].map(pair).join(' ')}`);
    svg.querySelector('#handles').setAttribute('d', [segment(start, first), segment(end, second)].join(' '));
    putPoint(svg.querySelector('#p1'), first);
    putPoint(svg.querySelector('#p2'), second);
  }

  function drawCursor(svg, time, output) {
    putPoint(svg.querySelector('#cursor'), plotPoint(time, output));
  }

  function drawGuide(polygon, stage, points) {
    const {left, top} = stage.getBoundingClientRect();
    const coordinates = (points || []).map(({x, y}) => pair([x - left, y - top]));
    polygon.setAttribute('points', coordinates.join(' '));
  }

  window.IseoWebsiteDrawing = Object.freeze({bezierSamples, drawResponse, setupPlot, drawCurve, drawCursor, drawGuide});
})();

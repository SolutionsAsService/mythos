<script setup lang="ts">
import { drag } from 'd3-drag'
import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationNodeDatum } from 'd3-force'
import { select } from 'd3-selection'
import { zoom, zoomIdentity, type ZoomBehavior } from 'd3-zoom'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { download } from '../lib/download.ts'
import { CATEGORIES, RELATION_TYPES, type Relation } from '../lib/model.ts'
import { useAtlas } from '../stores/atlas.ts'

const props = withDefaults(defineProps<{
  nodes: string[]; relations: Relation[]; selected?: string; dimOthers?: boolean
  labels?: boolean; descriptions?: boolean; height?: string
}>(), { selected: '', dimOthers: true, labels: true, descriptions: false, height: '30rem' })
const emit = defineEmits<{ select: [slug: string]; open: [slug: string] }>()

interface Node extends SimulationNodeDatum { id: string }
interface Link { source: Node; target: Node; r: Relation }

const atlas = useAtlas()
const svg = ref<SVGSVGElement>()
const positions = new Map<string, { x: number; y: number }>()
let behaviour: ZoomBehavior<SVGSVGElement, unknown>
let nodes: Node[] = []
let links: Link[] = []
let observer: ResizeObserver | undefined

function layout() {
  const known = new Set(positions.keys())
  nodes = props.nodes.map((id, i) => {
    // Spiral start positions keep the layout deterministic.
    const p = positions.get(id) ?? { x: Math.sqrt(i + 1) * 30 * Math.cos(i * 2.4), y: Math.sqrt(i + 1) * 30 * Math.sin(i * 2.4) }
    return { id, x: p.x, y: p.y }
  })
  const byId = new Map(nodes.map(n => [n.id, n]))
  links = props.relations.flatMap(r => {
    const source = byId.get(r.source), target = byId.get(r.target)
    return source && target ? [{ source, target, r }] : []
  })
  const sim = forceSimulation(nodes)
    .force('link', forceLink<Node, Link>(links).distance(l => (l.source.id === props.selected || l.target.id === props.selected ? 160 : 75)).strength(0.25))
    .force('charge', forceManyBody().strength(nodes.length > 250 ? -90 : -220).distanceMax(500))
    .force('collide', forceCollide(30))
    .force('x', forceX(0).strength(0.05))
    .force('y', forceY(0).strength(0.07))
    .stop()
  sim.tick(known.size && nodes.every(n => known.has(n.id)) ? 30 : nodes.length > 250 ? 180 : 280)
  for (const n of nodes) positions.set(n.id, { x: n.x!, y: n.y! })
}

function draw() {
  const root = select(svg.value!).select<SVGGElement>('g.stage')
  root.selectAll('*').remove()
  const line = root.append('g').selectAll('line').data(links).join('line')
    .attr('stroke', l => RELATION_TYPES[l.r.type].color)
    .attr('stroke-dasharray', l => (l.r.type === 'sc' || l.r.evidence === 'x' ? '2 4' : l.r.evidence === 'i' ? '6 4' : null))
  line.append('title').text(l => `${RELATION_TYPES[l.r.type].label}: ${l.r.description}`)
  // Label the selected node's links. On crowded nodes only the influence and analysis links are named.
  let labelled = links.filter(l => props.selected && (l.source.id === props.selected || l.target.id === props.selected))
  if (labelled.length > 14) labelled = labelled.filter(l => RELATION_TYPES[l.r.type].influence && l.r.type !== 'cr').slice(0, 14)
  const edgeText = root.append('g').attr('font-size', 8).attr('text-anchor', 'middle').attr('fill', '#a9b0bd')
    .selectAll('text').data(labelled).join('text')
    .text(l => (props.descriptions ? l.r.description : RELATION_TYPES[l.r.type].label))
  const node = root.append('g').selectAll<SVGGElement, Node>('g').data(nodes).join('g')
    .attr('class', 'node').attr('tabindex', 0).attr('role', 'button').style('cursor', 'pointer')
    .attr('aria-label', n => atlas.entity(n.id)?.name ?? n.id)
    .on('click', (_, n) => emit('select', n.id))
    .on('dblclick', (ev: Event, n) => { ev.stopPropagation(); emit('open', n.id) })
    .on('keydown', (ev: KeyboardEvent, n) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); emit('select', n.id) } })
  node.append('circle')
    .attr('r', n => CATEGORIES[atlas.entity(n.id)!.category].r)
    .attr('fill', n => (atlas.entity(n.id)!.category === 'arc' ? '#0d1017' : atlas.colorOf(atlas.entity(n.id)!.category)))
    .attr('stroke', n => (n.id === props.selected ? '#fff' : atlas.colorOf(atlas.entity(n.id)!.category)))
    .attr('stroke-width', n => (n.id === props.selected ? 3.5 : 1.5))
  node.append('title').text(n => atlas.entity(n.id)!.name)
  if (props.labels) node.append('text')
    .attr('dy', n => CATEGORIES[atlas.entity(n.id)!.category].r + 11).attr('text-anchor', 'middle')
    .attr('font-size', 10).attr('fill', '#e8dcc0').attr('paint-order', 'stroke').attr('stroke', '#0d1017').attr('stroke-width', 3)
    .text(n => atlas.entity(n.id)!.name)

  const near = new Set([props.selected])
  for (const l of links) {
    if (l.source.id === props.selected) near.add(l.target.id)
    if (l.target.id === props.selected) near.add(l.source.id)
  }
  const dim = props.dimOthers && props.selected && nodes.some(n => n.id === props.selected)
  const touches = (l: Link) => l.source.id === props.selected || l.target.id === props.selected
  node.attr('opacity', n => (dim && !near.has(n.id) ? 0.18 : 1))
  line.attr('opacity', l => (dim ? (touches(l) ? 0.95 : 0.07) : 0.45))

  const place = () => {
    line.attr('x1', l => l.source.x!).attr('y1', l => l.source.y!).attr('x2', l => l.target.x!).attr('y2', l => l.target.y!)
    edgeText.attr('x', l => (l.source.x! + l.target.x!) / 2).attr('y', l => (l.source.y! + l.target.y!) / 2)
    node.attr('transform', n => `translate(${n.x},${n.y})`)
  }
  node.call(drag<SVGGElement, Node>().clickDistance(4).on('drag', (ev, n) => {
    n.x = ev.x; n.y = ev.y
    positions.set(n.id, { x: ev.x, y: ev.y })
    place()
  }))
  place()
}

function fit() {
  const el = svg.value
  if (!el || !nodes.length) return
  const xs = nodes.map(n => n.x!), ys = nodes.map(n => n.y!)
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const { clientWidth: w, clientHeight: h } = el
  const k = Math.min(1.5, w / (x1 - x0 + 120), h / (y1 - y0 + 90))
  select(el).call(behaviour.transform, zoomIdentity.translate(w / 2 - k * (x0 + x1) / 2, h / 2 - k * (y0 + y1) / 2).scale(k))
}
const zoomBy = (k: number) => select(svg.value!).call(behaviour.scaleBy, k)

function markup() {
  const el = svg.value!
  const copy = el.cloneNode(true) as SVGSVGElement
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  copy.setAttribute('width', String(el.clientWidth))
  copy.setAttribute('height', String(el.clientHeight))
  copy.setAttribute('style', 'background:#0d1017;font-family:sans-serif')
  return new XMLSerializer().serializeToString(copy)
}
const exportSvg = () => download('mythos-atlas.svg', markup(), 'image/svg+xml')
function exportPng() {
  const img = new Image()
  img.onload = () => {
    const c = Object.assign(document.createElement('canvas'), { width: img.width * 2, height: img.height * 2 })
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#0d1017'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.drawImage(img, 0, 0, c.width, c.height)
    c.toBlob(b => b && download('mythos-atlas.png', b))
  }
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup())}`
}
defineExpose({ fit, zoomBy, exportSvg, exportPng })

onMounted(() => {
  behaviour = zoom<SVGSVGElement, unknown>().scaleExtent([0.08, 5])
    .on('zoom', ev => select(svg.value!).select('g.stage').attr('transform', ev.transform.toString()))
  select(svg.value!).call(behaviour).on('dblclick.zoom', null)
  layout(); draw(); fit()
  observer = new ResizeObserver(() => fit())
  observer.observe(svg.value!)
})
onBeforeUnmount(() => observer?.disconnect())
watch(() => `${props.nodes.join()}|${props.relations.map(r => r.id).join()}`, () => { layout(); draw(); fit() })
watch(() => [props.selected, props.dimOthers, props.labels, props.descriptions, atlas.colors], draw, { deep: true })
</script>

<template>
  <svg ref="svg" class="block w-full touch-none select-none" :style="{ height }" role="group" aria-label="Relationship graph"><g class="stage" /></svg>
</template>

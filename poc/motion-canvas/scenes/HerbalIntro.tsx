import {makeScene2D, Rect, Txt, Line, Circle, Img} from '@motion-canvas/2d';
import {all, createRef, waitFor, easeOutCubic, easeInOutSine} from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  const panel = createRef<Rect>();
  const halo = createRef<Circle>();
  const ring = createRef<Circle>();
  const orbitLeft = createRef<Circle>();
  const orbitRight = createRef<Circle>();
  const glintLeft = createRef<Circle>();
  const glintRight = createRef<Circle>();
  const stem = createRef<Line>();
  const logo = createRef<Img>();
  const eyebrow = createRef<Txt>();
  const title = createRef<Txt>();
  const subtitle = createRef<Txt>();
  const footer = createRef<Txt>();
  const leafA = createRef<Rect>();
  const leafB = createRef<Rect>();
  const leafC = createRef<Rect>();
  const leafD = createRef<Rect>();
  const veinA = createRef<Line>();
  const veinB = createRef<Line>();
  const veinC = createRef<Line>();
  const veinD = createRef<Line>();
  const seed = createRef<Circle>();

  view.add(
    <>
      <Rect width={1080} height={1920} fill={'#E9E1D1'} />
      <Circle x={0} y={-270} size={1160} fill={'#F3EBDD'} opacity={0.72} />
      <Circle x={0} y={-270} size={980} stroke={'#D7C6A2'} lineWidth={2} opacity={0.75} />
      <Rect ref={panel} width={930} height={1740} radius={48}
        fill={'#F7F2E8'} stroke={'#B89A62'} lineWidth={3} />
      <Circle ref={halo} x={0} y={-330} size={610} fill={'#DCE2D1'} opacity={0} />
      <Circle ref={ring} x={0} y={-330} size={500} stroke={'#B89A62'} lineWidth={3} opacity={0} />
      <Circle ref={orbitLeft} x={-300} y={-325} size={42} stroke={'#B89A62'} lineWidth={3} opacity={0} />
      <Circle ref={orbitRight} x={300} y={-325} size={26} fill={'#B89A62'} opacity={0} />
      <Circle ref={glintLeft} x={-355} y={-85} size={12} fill={'#71835E'} opacity={0} />
      <Circle ref={glintRight} x={355} y={-565} size={16} fill={'#B89A62'} opacity={0} />
      <Circle x={0} y={-330} size={440} stroke={'#FFFFFF'} lineWidth={2} opacity={0.65} />
      <Line ref={stem} points={[[0, 35], [0, -420]]}
        stroke={'#536B48'} lineWidth={13} lineCap={'round'} />
      <Rect ref={leafA} x={-102} y={-145} width={210} height={92} radius={46}
        rotation={-27} fill={'#536B48'} />
      <Rect ref={leafB} x={108} y={-245} width={220} height={96} radius={48}
        rotation={27} fill={'#71835E'} />
      <Rect ref={leafC} x={-98} y={-320} width={190} height={82} radius={41}
        rotation={-27} fill={'#71835E'} />
      <Rect ref={leafD} x={95} y={-390} width={175} height={76} radius={38}
        rotation={27} fill={'#536B48'} />
      <Line ref={veinA} points={[[-190, -190], [-30, -145]]} stroke={'#DCE2D1'} lineWidth={3} opacity={0.85} />
      <Line ref={veinB} points={[[30, -245], [205, -285]]} stroke={'#E9E1D1'} lineWidth={3} opacity={0.85} />
      <Line ref={veinC} points={[[-185, -355], [-28, -320]]} stroke={'#E9E1D1'} lineWidth={3} opacity={0.85} />
      <Line ref={veinD} points={[[30, -390], [175, -425]]} stroke={'#DCE2D1'} lineWidth={3} opacity={0.85} />
      <Circle ref={seed} x={0} y={-465} size={72} fill={'#B89A62'} />
      <Circle x={0} y={-465} size={30} fill={'#DCC99F'} opacity={0.85} />
      <Img ref={logo} src={'/logo.webp'} width={132} height={132} y={455} />
      <Txt ref={eyebrow} y={535} text={'عطاری بهشت | روایت طبیعت و دانایی'}
        fontFamily={'Vazirmatn, sans-serif'} fontSize={27}
        fill={'#65705A'} opacity={0} />
      <Txt ref={title} y={650} text={'راز طبیعت، در دل گیاهان'}
        fontFamily={'Vazirmatn, sans-serif'} fontSize={60}
        fill={'#263326'} opacity={0} />
      <Line points={[[-180, 730], [180, 730]]} stroke={'#B89A62'} lineWidth={3} />
      <Txt ref={subtitle} y={800} text={'شناخت آگاهانه؛ انتخابی برای زندگی سالم‌تر'}
        fontFamily={'Vazirmatn, sans-serif'} fontSize={28}
        fill={'#65705A'} opacity={0} />
      <Txt ref={footer} y={1330} text={'پیشگیری راحت‌تر از درمان است'}
        fontFamily={'Vazirmatn, sans-serif'} fontSize={28}
        fill={'#536B48'} opacity={0} />
      <Line points={[[-210, 1400], [210, 1400]]} stroke={'#B89A62'} lineWidth={2} opacity={0.8} />
    </>
  );

  panel().scale(0.96);
  halo().scale(0.82);
  halo().opacity(0);
  ring().scale(0.82);
  ring().opacity(0);
  stem().end(0);
  for (const leaf of [leafA(), leafB(), leafC(), leafD()]) leaf.scale(0);
  seed().scale(0);
  logo().opacity(0);
  yield* all(
    panel().scale(1, 0.75, easeOutCubic),
    stem().end(1, 1.0, easeOutCubic),
    seed().scale(1, 0.55, easeOutCubic),
    halo().opacity(0.55, 0.7),
    ring().opacity(0.8, 0.8),
    ring().scale(1, 1.0, easeOutCubic),\n    orbitLeft().scale(1, 0.6, easeOutCubic),\n    orbitLeft().opacity(0.9, 0.6),\n    orbitRight().scale(1, 0.6, easeOutCubic),\n    orbitRight().opacity(0.9, 0.6),\n    glintLeft().opacity(0.8, 0.8),\n    glintRight().opacity(0.8, 0.8),
  );
  yield* all(
    leafA().scale(1, 0.35, easeOutCubic),
    leafB().scale(1, 0.35, easeOutCubic),
    leafC().scale(1, 0.35, easeOutCubic),
    leafD().scale(1, 0.35, easeOutCubic),
    logo().opacity(1, 0.5),
    eyebrow().opacity(1, 0.5),
    title().opacity(1, 0.65),
  );
  yield* subtitle().opacity(1, 0.6);
  yield* footer().opacity(1, 0.6);
  yield* all(\n    ring().rotation(12, 3, easeInOutSine),\n    orbitLeft().position.x(-275, 3, easeInOutSine),\n    orbitRight().position.x(275, 3, easeInOutSine),\n  );
  yield* waitFor(1.5);
});

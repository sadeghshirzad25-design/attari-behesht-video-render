import {makeScene2D, Rect, Txt, Line, Circle, Img} from '@motion-canvas/2d';
import {all, createRef, waitFor, easeOutCubic, easeInOutSine} from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  const panel = createRef<Rect>();
  const halo = createRef<Circle>();
  const ring = createRef<Circle>();
  const stem = createRef<Line>();
  const leafLeft = createRef<Line>();
  const leafRight = createRef<Line>();
  const seed = createRef<Circle>();
  const logo = createRef<Img>();
  const eyebrow = createRef<Txt>();
  const title = createRef<Txt>();
  const subtitle = createRef<Txt>();
  const footer = createRef<Txt>();

  view.add(
    <>
      <Rect width={1080} height={1920} fill={'#E9E1D1'} />
      <Circle x={0} y={-270} size={1160} fill={'#F3EBDD'} opacity={0.72} />
      <Circle x={0} y={-270} size={980} stroke={'#D7C6A2'} lineWidth={2} opacity={0.75} />
      <Rect ref={panel} width={930} height={1740} radius={48}
        fill={'#F7F2E8'} stroke={'#B89A62'} lineWidth={3} />
      <Circle ref={halo} x={0} y={-330} size={610} fill={'#DCE2D1'} opacity={0} />
      <Circle ref={ring} x={0} y={-330} size={500} stroke={'#B89A62'} lineWidth={3} opacity={0} />
      <Line ref={stem} points={[[0, 40], [0, -420]]}
        stroke={'#536B48'} lineWidth={18} lineCap={'round'} />
      <Line ref={leafLeft} points={[[0, -170], [-105, -245], [-210, -220]]}
        stroke={'#536B48'} lineWidth={16} lineCap={'round'} end={0} />
      <Line ref={leafRight} points={[[0, -270], [105, -345], [210, -320]]}
        stroke={'#71835E'} lineWidth={16} lineCap={'round'} end={0} />
      <Circle ref={seed} x={0} y={-465} size={86} fill={'#B89A62'} />
      <Img ref={logo} src={'/logo.webp'} width={142} height={142} y={540} />
      <Txt ref={eyebrow} y={675} text={'عطاری بهشت | روایت طبیعت و دانایی'}
        fontFamily={'Vazirmatn, sans-serif'} fontSize={30}
        fill={'#65705A'} opacity={0} />
      <Txt ref={title} y={790} text={'راز طبیعت، در دل گیاهان'}
        fontFamily={'Vazirmatn, sans-serif'} fontSize={66}
        fill={'#263326'} opacity={0} />
      <Line points={[[-180, 875], [180, 875]]} stroke={'#B89A62'} lineWidth={3} />
      <Txt ref={subtitle} y={955} text={'شناخت آگاهانه؛ انتخابی برای زندگی سالم‌تر'}
        fontFamily={'Vazirmatn, sans-serif'} fontSize={32}
        fill={'#65705A'} opacity={0} />
      <Txt ref={footer} y={1430} text={'پیشگیری راحت‌تر از درمان است'}
        fontFamily={'Vazirmatn, sans-serif'} fontSize={30}
        fill={'#536B48'} opacity={0} />
    </>
  );

  panel().scale(0.96);
  halo().scale(0.82);
  halo().opacity(0);
  ring().scale(0.82);
  ring().opacity(0);
  stem().end(0);
  leafLeft().end(0);
  leafRight().end(0);
  seed().scale(0);
  logo().opacity(0);
  yield* all(
    panel().scale(1, 0.75, easeOutCubic),
    stem().end(1, 1.0, easeOutCubic),
    seed().scale(1, 0.55, easeOutCubic),
    halo().opacity(0.55, 0.7),
    ring().opacity(0.8, 0.8),
    ring().scale(1, 1.0, easeOutCubic),
  );
  yield* all(
    leafLeft().end(1, 0.55, easeOutCubic),
    leafRight().end(1, 0.55, easeOutCubic),
    logo().opacity(1, 0.5),
    eyebrow().opacity(1, 0.5),
    title().opacity(1, 0.65),
  );
  yield* subtitle().opacity(1, 0.6);
  yield* footer().opacity(1, 0.6);
  yield* ring().rotation(12, 3, easeInOutSine);
  yield* waitFor(1.5);
});

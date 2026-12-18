import {makeScene2D, Rect, Txt, Line, Circle, Img} from '@motion-canvas/2d';
import {all, createRef, waitFor, easeOutCubic, easeInOutSine} from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  const shotA = createRef<Img>();
  const shotB = createRef<Img>();
  const shotC = createRef<Img>();
  const shade = createRef<Rect>();
  const logo = createRef<Img>();
  const eyebrow = createRef<Txt>();
  const title = createRef<Txt>();
  const subtitle = createRef<Txt>();
  const footer = createRef<Txt>();
  const frame = createRef<Rect>();
  const accent = createRef<Line>();
  const marker = createRef<Circle>();

  view.add(
    <>
      <Rect width={1080} height={1920} fill={'#10180F'} />
      <Img ref={shotA} src={'/botanical-01.jpg'} width={1080} height={1920} opacity={0} />
      <Img ref={shotB} src={'/botanical-02.jpg'} width={1080} height={1920} opacity={0} />
      <Img ref={shotC} src={'/botanical-03.jpg'} width={1080} height={1920} opacity={0} />
      <Rect ref={shade} width={1080} height={1920} fill={'#10180F'} opacity={0.48} />
      <Rect ref={frame} width={1000} height={1810} radius={22}
        stroke={'#D4B778'} lineWidth={2} fill={'#10180F'} opacity={0.12} />
      <Line points={[[-390, -520], [-390, -250]]} stroke={'#D4B778'} lineWidth={4} opacity={0.9} />
      <Circle ref={marker} x={-390} y={-520} size={16} fill={'#D4B778'} />
      <Txt ref={eyebrow} x={-5} y={-520} text={'عطاری بهشت  |  روایت طبیعت و دانایی'}
        fontFamily={'Vazirmatn, sans-serif'} fontSize={27} fill={'#F1E8D6'} opacity={0} />
      <Txt ref={title} y={-340} text={'راز طبیعت، در دل گیاهان'}
        fontFamily={'Vazirmatn, sans-serif'} fontSize={62} fill={'#FFF9ED'} opacity={0} />
      <Line ref={accent} points={[[-175, -250], [175, -250]]} stroke={'#D4B778'} lineWidth={3} opacity={0} />
      <Txt ref={subtitle} y={-165} text={'هر برگ، روایتی از شناخت و شگفتی'}
        fontFamily={'Vazirmatn, sans-serif'} fontSize={31} fill={'#F1E8D6'} opacity={0} />
      <Txt ref={footer} y={625} text={'پیشگیری راحت‌تر از درمان است'}
        fontFamily={'Vazirmatn, sans-serif'} fontSize={29} fill={'#F1E8D6'} opacity={0} />
      <Img ref={logo} src={'/logo.webp'} width={118} height={118} y={760} opacity={0} />
    </>
  );

  for (const shot of [shotA(), shotB(), shotC()]) shot.scale(1.12);
  yield* all(
    shotA().opacity(1, 0.9, easeOutCubic),
    shotA().scale(1.04, 5.2, easeInOutSine),
    eyebrow().opacity(1, 0.7),
    title().opacity(1, 0.9),
    accent().opacity(0.9, 0.6),
    subtitle().opacity(1, 0.8),
    marker().position.y(-455, 0.8, easeOutCubic),
  );
  yield* waitFor(0.7);
  yield* all(
    shotA().opacity(0, 1.1),
    shotB().opacity(1, 1.1),
    shotB().scale(1.035, 5.4, easeInOutSine),
    title().y(-360, 1.0, easeInOutSine),
  );
  yield* waitFor(0.5);
  yield* all(
    shotB().opacity(0, 1.1),
    shotC().opacity(1, 1.1),
    shotC().scale(1.035, 5.4, easeInOutSine),
    shade().opacity(0.58, 1.0),
    footer().opacity(1, 0.8),
    logo().opacity(1, 0.8),
  );
  yield* waitFor(1.2);
});

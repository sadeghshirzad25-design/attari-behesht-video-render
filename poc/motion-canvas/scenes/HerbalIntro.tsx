import {makeScene2D, Rect, Txt, Line, Circle, Img} from '@motion-canvas/2d';
import {all, createRef, waitFor, easeOutCubic, easeInOutSine} from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  const a = createRef<Img>(), b = createRef<Img>(), c = createRef<Img>();
  const shade = createRef<Rect>(), logo = createRef<Img>();
  const kicker = createRef<Txt>(), accent = createRef<Line>(), marker = createRef<Circle>();
  const t1 = createRef<Img>(), t2 = createRef<Img>(), t3 = createRef<Img>();
  const c1 = createRef<Img>(), c2 = createRef<Img>(), c3 = createRef<Img>(), c4 = createRef<Img>();
  const tag1 = createRef<Img>(), tag2 = createRef<Img>();

  view.add(
    <>
      <Rect width={1080} height={1920} fill={'#10180F'} />
      <Img ref={a} src={'/air-01.jpg'} width={1080} height={1920} opacity={0} />
      <Img ref={b} src={'/air-02.jpg'} width={1080} height={1920} opacity={0} />
      <Img ref={c} src={'/air-03.jpg'} width={1080} height={1920} opacity={0} />
      <Rect ref={shade} width={1080} height={1920} fill={'#10180F'} opacity={0.56} />
      <Rect width={1000} height={1810} radius={22} stroke={'#D4B778'} lineWidth={2} fill={'#10180F'} opacity={0.10}/>
      <Line points={[[-390,-560],[-390,-280]]} stroke={'#D4B778'} lineWidth={4}/>
      <Circle ref={marker} x={-390} y={-560} size={16} fill={'#D4B778'}/>
      <Txt ref={kicker} x={0} y={-565} width={900} textAlign={'center'} text={'یک دقیقه با حکیم  |  ستهٔ ضروریه'} fontFamily={'Vazirmatn, sans-serif'} fontSize={27} fill={'#F1E8D6'} opacity={0}/>
      <Img ref={t1} src={'/persian/title-01.png'} y={-370} width={900} height={170} opacity={0}/>
      <Img ref={t2} src={'/persian/title-02.png'} y={-370} width={900} height={170} opacity={0}/>
      <Img ref={t3} src={'/persian/title-03.png'} y={-370} width={900} height={170} opacity={0}/>
      <Line ref={accent} points={[[-210,-275],[210,-275]]} stroke={'#D4B778'} lineWidth={3} opacity={0}/>
      <Img ref={c1} src={'/persian/copy-01.png'} y={-135} width={900} height={230} opacity={0}/>
      <Img ref={c2} src={'/persian/copy-02.png'} y={-135} width={900} height={250} opacity={0}/>
      <Img ref={c3} src={'/persian/copy-03.png'} y={-135} width={900} height={250} opacity={0}/>
      <Img ref={c4} src={'/persian/copy-04.png'} y={-135} width={900} height={250} opacity={0}/>
      <Img ref={tag1} src={'/persian/tag-01.png'} y={620} width={900} height={100} opacity={0}/>
      <Img ref={tag2} src={'/persian/tag-02.png'} y={620} width={900} height={100} opacity={0}/>
      <Img ref={logo} src={'/logo.webp'} width={118} height={118} y={770} opacity={0}/>
    </>
  );

  for (const shot of [a(),b(),c()]) shot.scale(1.13);
  yield* all(a().opacity(1,1), a().scale(1.04,10,easeInOutSine),
    kicker().opacity(1,0.8), t1().opacity(1,1), accent().opacity(1,0.7),
    c1().opacity(1,1), marker().position.y(-475,1,easeOutCubic));
  yield* waitFor(8);
  yield* all(a().opacity(0,1.2), b().opacity(1,1.2), b().scale(1.04,11,easeInOutSine),
    t1().opacity(0,0.5), t2().opacity(1,0.5), c1().opacity(0,0.5), c2().opacity(1,0.5));
  yield* waitFor(9);
  yield* all(b().opacity(0,1.2), c().opacity(1,1.2), c().scale(1.04,11,easeInOutSine),
    t2().opacity(0,0.5), t3().opacity(1,0.5), c2().opacity(0,0.5), c3().opacity(1,0.5),
    tag1().opacity(1,1), logo().opacity(1,1), shade().opacity(0.62,1));
  yield* waitFor(8);
  yield* all(c3().opacity(0,0.5), c4().opacity(1,0.5), tag1().opacity(0,0.5), tag2().opacity(1,0.5));
  yield* waitFor(4);
});

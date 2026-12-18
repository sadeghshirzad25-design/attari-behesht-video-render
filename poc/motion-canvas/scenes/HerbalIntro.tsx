import {makeScene2D, Rect, Txt, Line, Circle} from '@motion-canvas/2d';
import {all, createRef, waitFor, easeOutCubic} from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  const panel = createRef<Rect>();
  const title = createRef<Txt>();
  const subtitle = createRef<Txt>();
  const stem = createRef<Line>();
  const seed = createRef<Circle>();

  view.add(
    <>
      <Rect ref={panel} width={920} height={1560} radius={54}
        fill={'#F3EBDD'} stroke={'#B89A62'} lineWidth={3} />
      <Line ref={stem} points={[[0, 360], [0, -180]]}
        stroke={'#536B48'} lineWidth={12} lineCap={'round'} />
      <Circle ref={seed} x={0} y={-210} size={110}
        fill={'#B89A62'} />
      <Txt ref={title} y={480} text={'راز طبیعت، در دل گیاهان'}
        fontFamily={'Vazirmatn, sans-serif'} fontSize={66}
        fill={'#263326'} opacity={0} />
      <Txt ref={subtitle} y={590} text={'روایت علمی و آگاهانه در عطاری بهشت'}
        fontFamily={'Vazirmatn, sans-serif'} fontSize={34}
        fill={'#65705A'} opacity={0} />
    </>
  );

  panel().scale(0.94);
  stem().end(0);
  seed().scale(0);
  yield* all(
    panel().scale(1, 0.8, easeOutCubic),
    stem().end(1, 1.1, easeOutCubic),
    seed().scale(1, 0.6, easeOutCubic),
  );
  yield* title().opacity(1, 0.5);
  yield* subtitle().opacity(1, 0.5);
  yield* waitFor(2);
});
import {makeScene2D, Rect, Txt, Line, Circle, Img} from '@motion-canvas/2d';
import {all, createRef, waitFor, easeOutCubic, easeInOutSine} from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  const a = createRef<Img>(), b = createRef<Img>(), c = createRef<Img>();
  const shade = createRef<Rect>(), logo = createRef<Img>();
  const kicker = createRef<Txt>(), title = createRef<Txt>();
  const copy = createRef<Txt>(), tag = createRef<Txt>();
  const accent = createRef<Line>(), marker = createRef<Circle>();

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
      <Txt ref={title} x={0} y={-370} width={900} textAlign={'center'} textWrap={true} text={'هوا؛ نخستین رکن سلامتی'} fontFamily={'Vazirmatn, sans-serif'} fontSize={54} fill={'#FFF9ED'} opacity={0}/>
      <Line ref={accent} points={[[-210,-275],[210,-275]]} stroke={'#D4B778'} lineWidth={3} opacity={0}/>
      <Txt ref={copy} x={0} y={-135} width={880} textAlign={'center'} textWrap={true} text={'کیفیت هوایی که هر روز تنفس می‌کنیم، بخشی از سبک زندگی ماست.'} fontFamily={'Vazirmatn, sans-serif'} fontSize={30} fill={'#F1E8D6'} opacity={0}/>
      <Txt ref={tag} x={0} y={620} width={900} textAlign={'center'} textWrap={true} text={'سه عادت ساده برای هوای بهتر'} fontFamily={'Vazirmatn, sans-serif'} fontSize={30} fill={'#FFF9ED'} opacity={0}/>
      <Img ref={logo} src={'/logo.webp'} width={118} height={118} y={770} opacity={0}/>
    </>
  );

  for (const shot of [a(),b(),c()]) shot.scale(1.13);
  yield* all(a().opacity(1,1), a().scale(1.04,10,easeInOutSine),
    kicker().opacity(1,0.8), title().opacity(1,1), accent().opacity(1,0.7),
    copy().opacity(1,1), marker().position.y(-475,1,easeOutCubic));
  yield* waitFor(8);
  yield* all(a().opacity(0,1.2), b().opacity(1,1.2), b().scale(1.04,11,easeInOutSine),
    title().text('هوا را تازه نگه داریم',1), copy().text('تهویهٔ منظم فضا، دوری از دود و آلودگی، و پرهیز از سوزاندن مواد خوشبوکننده در فضای بسته.',1));
  yield* waitFor(9);
  yield* all(b().opacity(0,1.2), c().opacity(1,1.2), c().scale(1.04,11,easeInOutSine),
    title().text('از هوای پاک سهمی بسازیم',1), copy().text('در زمان مناسب، پنجره‌ها را باز کنیم؛ فعالیت بیرون را با کیفیت هوای منطقه هماهنگ کنیم؛ و از منابع دود در خانه فاصله بگیریم.',1),
    tag().opacity(1,1), logo().opacity(1,1), shade().opacity(0.62,1));
  yield* waitFor(8);
  yield* all(copy().text('در نگاه طب ایرانی، هوا از ارکان مهم تندرستی است؛ امروز هم کیفیت هوای محیط، موضوعی جدی برای مراقبت روزانه است.',1),
    tag().text('پیشگیری راحت‌تر از درمان است',1));
  yield* waitFor(4);
});

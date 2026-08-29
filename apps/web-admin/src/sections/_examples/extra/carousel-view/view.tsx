import { _mock } from 'src/_mock';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { paths } from 'src/routes/paths';
import { ComponentHero } from '../../component-hero';
import { ScrollToViewTemplate } from '../../component-template';
import { CarouselAlign } from './carousel-align';
import { CarouselAnimation } from './carousel-animation';
import { CarouselAutoHeight } from './carousel-auto-height';
import { CarouselAutoScroll } from './carousel-auto-scroll';
import { CarouselAutoplay } from './carousel-autoplay';
import { CarouselCustoms } from './carousel-customs';
import { CarouselDotsNumber } from './carousel-dots-number';
import { CarouselFade } from './carousel-fade';
import { CarouselOpacity } from './carousel-opacity';
import { CarouselParallax } from './carousel-parallax';
import { CarouselProgress } from './carousel-progress';
import { CarouselRightToLeft } from './carousel-right-to-left';
import { CarouselScale } from './carousel-scale';
import { CarouselThumbsX } from './carousel-thumbs-x';
import { CarouselThumbsY } from './carousel-thumbs-y';
import { CarouselVariableWidths } from './carousel-variable-widths';
import { CarouselYaxis } from './carousel-yaxis';

const SLIDES = [...Array(20)].map((_, index) => ({
  id: _mock.id(index),
  title: _mock.postTitle(index),
  coverUrl: _mock.image.cover(index),
  description: _mock.description(index),
}));

const DEMO = [
  { name: 'Align', component: <CarouselAlign data={SLIDES.slice(11, 15) as any} /> },
  { name: 'Progress', component: <CarouselProgress data={SLIDES.slice(3, 7) as any} /> },
  { name: 'Opacity', component: <CarouselOpacity data={SLIDES.slice(8, 12) as any} /> },
  { name: 'Scale', component: <CarouselScale data={SLIDES.slice(10, 14) as any} /> },
  { name: 'Fade', component: <CarouselFade data={SLIDES.slice(11, 15) as any} /> },
  { name: 'Parallax', component: <CarouselParallax data={SLIDES.slice(11, 15) as any} /> },
  {
    name: 'Right-to-left',
    component: <CarouselRightToLeft data={SLIDES.slice(15, 19) as any} />,
  },
  { name: 'Autoplay', component: <CarouselAutoplay data={SLIDES.slice(2, 6) as any} /> },
  { name: 'Auto Scroll', component: <CarouselAutoScroll data={SLIDES.slice(3, 7) as any} /> },
  { name: 'Thumbs-x', component: <CarouselThumbsX data={SLIDES.slice(3, 11) as any} /> },
  { name: 'Thumbs-y', component: <CarouselThumbsY data={SLIDES.slice(2, 10) as any} /> },
  {
    name: 'Variable widths',
    component: <CarouselVariableWidths data={SLIDES.slice(8, 12) as any} />,
  },
  { name: 'Auto height', component: <CarouselAutoHeight data={SLIDES.slice(14, 18) as any} /> },
  { name: 'Y-axis', component: <CarouselYaxis data={SLIDES.slice(4, 8) as any} /> },
  { name: 'Dots number', component: <CarouselDotsNumber data={SLIDES.slice(8, 16) as any} /> },
  { name: 'Animation', component: <CarouselAnimation data={SLIDES.slice(16, 20) as any} /> },
  { name: 'Customs', component: <CarouselCustoms data={SLIDES.slice(8, 14) as any} /> },
];

// ----------------------------------------------------------------------

export function CarouselView() {
  return (
    <>
      <ComponentHero>
        <CustomBreadcrumbs
          heading='Carousel'
          links={[{ name: 'Components', href: paths.components }, { name: 'Carousel' }]}
          moreLink={['https://www.embla-carousel.com/']}
        />
      </ComponentHero>

      <ScrollToViewTemplate data={DEMO} />
    </>
  );
}

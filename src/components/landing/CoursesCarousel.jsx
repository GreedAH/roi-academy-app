import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Image } from 'lucide-react';
import { getCourses } from '../../api/courses/courses';

export default function CoursesCarousel() {
  const rowRef = useRef(null);
  const [courses, setCourses] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

   useEffect(() => {
    let cancelled = false;
    getCourses()
      .then((data) => {
        if (cancelled) return;
        setCourses(data ?? []);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const update = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 1);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 1);
  }, []);

  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [update, courses]);

  const scroll = (direction) => {
    const el = rowRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth, behavior: 'smooth' });
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); scroll(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); scroll(-1); }
  };

  const arrow =
    'rounded-full border border-line bg-surface p-2 text-fg disabled:cursor-not-allowed disabled:opacity-40';

  const message =
    status === 'loading'
      ? 'Loading courses...'
      : status === 'error'
        ? 'Could not load courses. Please try again later.'
        : courses.length === 0
          ? 'No courses available.'
          : null;

  return (
    <section id="courses" className="scroll-mt-16 bg-surface py-16">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-3xl font-bold text-fg">Our courses</h2>
          <div className="flex gap-2">
            <button type="button" aria-label="Previous courses" className={arrow} disabled={!!message || atStart} onClick={() => scroll(-1)}>
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" aria-label="Next courses" className={arrow} disabled={!!message || atEnd} onClick={() => scroll(1)}>
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {message ? (
          <p role={status === 'error' ? 'alert' : 'status'} className="mt-8 text-fg/70">
            {message}
          </p>
        ) : (
          <ul
            ref={rowRef}
            onScroll={update}
            onKeyDown={onKeyDown}
            tabIndex={0}
            aria-label="Courses carousel"
            className="relative mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {courses.map((course) => (
              <li
                key={course.id}
                className="shrink-0 basis-full snap-start rounded-2xl border border-line bg-canvas p-4 sm:basis-[calc(50%-0.5rem)] lg:basis-[calc(33.333%-0.667rem)]"
              >
                <div
                  role="img"
                  aria-label={`${course.title} course image placeholder`}
                  className="flex aspect-video items-center justify-center rounded-xl bg-surface-2"
                >
                  <Image aria-hidden="true" className="h-8 w-8 text-fg/50" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-fg">{course.title}</h3>
                <p className="mt-1 text-sm text-fg/70">{course.description}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="rounded-full border border-line bg-surface-2 px-3 py-1 text-xs text-fg">
                    {course.durationMonths} months
                  </span>
                  <Link to={`/courses/${course.id}`} className="text-sm font-medium text-fg underline">
                    Learn more<span className="sr-only"> about {course.title}</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

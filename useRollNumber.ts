/**
 * 数字滚动：进入可视区域触发 1.4s easeOut 计数，单次显示；离开视口暂停
 */
import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';

export function useRollNumber(el: Ref<HTMLElement | null>, targets: number[], dur = 1400) {
    const shown = ref(targets.map(() => 0));
    let io: IntersectionObserver | null = null;
    let timer = 0;
    let raf = 0;

    function roll() {
        cancelAnimationFrame(raf);
        const t0 = performance.now();
        const step = (t: number) => {
            const p = Math.min(1, (t - t0) / dur);
            const e = 1 - Math.pow(1 - p, 3);
            shown.value = targets.map((v) => Math.round(v * e));
            if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
    }
    function start() {
        stop();
        roll();
    }
    function stop() {
        if (timer) {
            clearInterval(timer);
            timer = 0;
        }
    }

    onMounted(() => {
        io = new IntersectionObserver(
            (es) => {
                if (es.some((x) => x.isIntersecting)) start();
                else stop();
            },
            { threshold: 0.3 }
        );
        if (el.value) io.observe(el.value);
    });
    onBeforeUnmount(() => {
        stop();
        io?.disconnect();
        cancelAnimationFrame(raf);
    });

    return shown;
}

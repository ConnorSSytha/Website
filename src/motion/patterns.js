export const ease = [0.22, 1, 0.36, 1];
export const viewport = {
  once: true,
  margin: "0px 0px 40px 0px",
  amount: 0.08,
};
export const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};
export const slideInLeft = {
  hidden: { opacity: 0, x: -26 },
  visible: { opacity: 1, x: 0 },
};
export const slideInRight = {
  hidden: { opacity: 0, x: 26 },
  visible: { opacity: 1, x: 0 },
};
export const scaleReveal = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: { opacity: 1, scale: 1 },
};
export const textReveal = {
  hidden: { y: "105%", rotate: 2 },
  visible: { y: 0, rotate: 0 },
};
export const lineDraw = {
  hidden: { pathLength: 0 },
  visible: (index = 0) => ({
    pathLength: 1,
    transition: { duration: 0.6, delay: index * 0.08, ease },
  }),
};
export const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};
export const nodeReveal = {
  hidden: { opacity: 0 },
  visible: (index = 0) => ({
    opacity: 1,
    transition: { duration: 0.3, delay: 0.08 + index * 0.09 },
  }),
};

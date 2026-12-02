import Image from "next/image";
import { motion, useTransform, type MotionValue } from "framer-motion";

export function ProfileImage({
  image,
  reversed,
  elapsed,
  fullyVisible,
}: {
  image: string;
  reversed: boolean;
  elapsed: MotionValue<number>;
  fullyVisible: boolean;
}) {
  const opacity = useTransform(elapsed, [0, 0.8], [0, 1]);
  const x = useTransform(elapsed, [0, 0.8], [reversed ? 20 : -20, 0]);
  const scale = useTransform(elapsed, [0, 0.8], [0.96, 1]);

  return (
    <motion.div className="portrait" style={fullyVisible ? { opacity: 1, x: 0, scale: 1 } : { opacity, x, scale }}>
      <Image src={image} alt="" fill sizes="(min-width: 1312px) 743px, 58vw" loading="eager" />
    </motion.div>
  );
}

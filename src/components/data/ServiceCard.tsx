import {
  Plane,
  Building2,
  Luggage,
  IdCard,
  Briefcase,
  CalendarDays,
  GraduationCap,
  Landmark,
  Ship,
  ShieldCheck,
  FileText,
  Car,
  MapPin,
  Package,
  Users,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { Service, ServiceIconName } from "@/lib/fixtures/services";
import styles from "./ServiceCard.module.css";

const serviceIconMap: Record<ServiceIconName, LucideIcon> = {
  plane: Plane,
  hotel: Building2,
  tour: Luggage,
  visa: IdCard,
  corporate: Briefcase,
  events: CalendarDays,
  education: GraduationCap,
  government: Landmark,
  cruise: Ship,
  insurance: ShieldCheck,
  documentation: FileText,
  ground: Car,
  destination: MapPin,
  cargo: Package,
  consultancy: Users,
  custom: Sparkles,
};

export function ServiceCard({ service }: { service: Service }) {
  const Icon = serviceIconMap[service.icon];

  return (
    <article className={styles.card}>
      <span className={styles.iconWrap} aria-hidden="true">
        <Icon size={20} />
      </span>
      <div>
        <h3 className={styles.title}>{service.title}</h3>
        <p className={styles.description}>{service.description}</p>
      </div>
    </article>
  );
}

export type Project = {
  id: string;
  name: string;
  region: string;
  apps: number;
  owner: string;
  updatedAt: string;
};

export type Template = {
  id: string;
  name: string;
  description: string;
  stack: string;
  addons: string[];
};

export const PROJECTS: Project[] = [
  {
    id: "p_01",
    name: "intergos-platform",
    region: "osc-fr1",
    apps: 4,
    owner: "platform-team",
    updatedAt: "il y a 2 h",
  },
  {
    id: "p_02",
    name: "billing-stack",
    region: "osc-secnum-fr1",
    apps: 2,
    owner: "finance-team",
    updatedAt: "hier",
  },
  {
    id: "p_03",
    name: "data-lab",
    region: "osc-fr1",
    apps: 1,
    owner: "data-team",
    updatedAt: "il y a 4 j",
  },
];

export const TEMPLATES: Template[] = [
  {
    id: "t_01",
    name: "Node.js + PostgreSQL",
    description:
      "API Express prête à l'emploi avec base PostgreSQL managée et Redis.",
    stack: "Node.js 20",
    addons: ["PostgreSQL", "Redis"],
  },
  {
    id: "t_02",
    name: "Next.js SSR",
    description:
      "Application Next.js 16 en App Router, avec pipeline de preview automatique.",
    stack: "Next.js 16",
    addons: ["Preview apps"],
  },
  {
    id: "t_03",
    name: "Python Worker",
    description:
      "Worker Python asynchrone branché sur RabbitMQ, idéal pour les traitements batch.",
    stack: "Python 3.12",
    addons: ["RabbitMQ"],
  },
  {
    id: "t_04",
    name: "Go API",
    description: "Service Go 1.22 minimaliste, optimisé pour la latence.",
    stack: "Go 1.22",
    addons: ["PostgreSQL"],
  },
];

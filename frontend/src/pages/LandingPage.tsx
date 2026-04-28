import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Bot, BriefcaseBusiness, FileSearch, ShieldCheck } from 'lucide-react';
import { PageShell } from '../components/layout/PageShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

const features = [
  { icon: FileSearch, title: 'Resume Intelligence', text: 'Parse, embed, and analyze PDF or DOCX resumes with structured ATS feedback.' },
  { icon: Bot, title: 'RAG Chat', text: 'Ask targeted questions against your resume context with streaming answers.' },
  { icon: BriefcaseBusiness, title: 'Job Discovery', text: 'Search JSearch first with Adzuna fallback and get suggested jobs from role fit.' },
  { icon: ShieldCheck, title: 'Hosted NIM Only', text: 'All model calls go through NVIDIA hosted APIs. No local model deployment.' },
];

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const staggerItem = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export function LandingPage() {
  return (
    <PageShell>
      <section className="py-section grid items-center gap-16 lg:grid-cols-[1.2fr_0.8fr]">
        <motion.div
          initial="hidden"
          animate="show"
          variants={staggerContainer}
        >
          <motion.h1
            variants={staggerItem}
            className="font-display text-display-lg font-normal leading-tight text-ink dark:text-on-dark text-balance"
          >
            Turn a resume into a strategic job hunt
          </motion.h1>
          <motion.p
            variants={staggerItem}
            className="mt-6 max-w-2xl text-lg leading-relaxed text-body dark:text-muted"
          >
            Upload your resume, receive structured recruiter-grade insights, chat with your resume, compare versions, match job descriptions, and generate targeted cover letters.
          </motion.p>
          <motion.div variants={staggerItem} className="mt-8 flex flex-wrap gap-3">
            <Link to="/upload">
              <Button size="lg">
                Get started for free
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link to="/jobs">
              <Button variant="secondary" size="lg">
                Explore Jobs
              </Button>
            </Link>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        >
          <Card elevated className="relative overflow-hidden">
            <h3 className="font-display text-title-md font-medium text-ink dark:text-on-dark">
              Live Intelligence Stack
            </h3>
            <div className="mt-6 space-y-4">
              {['FastAPI + Uvicorn', 'LangChain LCEL', 'NVIDIA NIM API', 'FAISS Vector Store', 'React + TanStack Query'].map((item, index) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.4 + index * 0.08 }}
                  className="flex h-12 items-center justify-between border-b border-hairline text-body dark:text-muted last:border-0"
                >
                  <span className="text-body-md font-medium">{item}</span>
                  <span className="font-display text-body-md text-muted">0{index + 1}</span>
                </motion.div>
              ))}
            </div>
          </Card>
        </motion.div>
      </section>

      <section className="pb-section grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, text }, index) => (
          <motion.div
            key={title}
            className="h-full"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.6 + index * 0.1 }}
          >
            <Card interactive className="h-full">
              <Icon className="h-8 w-8 text-ink dark:text-on-dark" />
              <h3 className="mt-5 font-display text-title-md font-medium text-ink dark:text-on-dark">
                {title}
              </h3>
              <p className="mt-3 text-body-md leading-relaxed text-body dark:text-muted">
                {text}
              </p>
            </Card>
          </motion.div>
        ))}
      </section>
      <footer className="py-8 text-center border-t border-hairline mt-auto">
        <p className="text-body-md text-muted dark:text-muted/80">
          Created by Aditya Kate | 3rd Year Data Science Student
        </p>
      </footer>
    </PageShell>
  );
}

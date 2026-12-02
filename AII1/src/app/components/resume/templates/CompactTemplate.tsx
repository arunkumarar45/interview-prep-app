import React from "react";
import type { ResumeFormData } from "../../../../types/resume";
import { AtsResumeDocument } from "./ResumeTemplateEngine";

export function CompactTemplate({ data }: { data: ResumeFormData }) {
  return <AtsResumeDocument data={data} variant="compact" />;
}

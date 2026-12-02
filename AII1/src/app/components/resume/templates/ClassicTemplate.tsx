import React from "react";
import type { ResumeFormData } from "../../../../types/resume";
import { AtsResumeDocument } from "./ResumeTemplateEngine";

export function ClassicTemplate({ data }: { data: ResumeFormData }) {
  return <AtsResumeDocument data={data} variant="classic" />;
}

import { ProjectDetail } from "./client";

export async function generateStaticParams() {
  return [
    { id: "proj_pneumonia" }, { id: "proj_skin_lesion" }, { id: "proj_lung_nodule" },
    { id: "proj_brain_tumor" }, { id: "proj_ehr_ner" }, { id: "proj_clinical_summary" },
    { id: "proj_med_qa" }, { id: "proj_med_kg" }, { id: "proj_dicom_viewer" },
    { id: "proj_his_mini" }, { id: "proj_covid_ct" }, { id: "proj_ecg_classify" },
    { id: "proj_pathology_ai" }, { id: "proj_label_tool" }, { id: "proj_report_gen" },
  ];
}

export default function Page({ params }: { params: { id: string } }) {
  return <ProjectDetail id={params.id} />;
}

import { Dialog, Form, Input, Radio, RadioGroup, Select, Textarea } from "tdesign-react";
import type { PageId } from "../mock";
import { PAGE_NAMES } from "../mock";

type FieldDef =
  | { label: string; kind: "input"; placeholder?: string; full?: boolean }
  | { label: string; kind: "select"; options: string[] }
  | { label: string; kind: "textarea"; placeholder?: string; full?: boolean }
  | { label: string; kind: "radio"; options: string[] };

const commonFields: FieldDef[] = [
  { label: "名称", kind: "input", placeholder: "请输入名称（虚构测试数据）" },
  { label: "所属分类", kind: "select", options: ["会员运营", "招商业务", "活动执行", "系统设置"] },
  { label: "负责人", kind: "select", options: ["顾问甲", "顾问乙", "顾问丙", "顾问丁"] },
  { label: "状态", kind: "radio", options: ["启用", "停用"] },
  { label: "生效日期", kind: "input", placeholder: "2026-12-18" },
  { label: "说明", kind: "textarea", placeholder: "请填写说明（虚构测试数据）", full: true },
];

const pageExtraFields: Partial<Record<PageId, FieldDef[]>> = {
  events: [
    { label: "活动时间", kind: "input", placeholder: "2026-12-20 14:00" },
    { label: "活动地点", kind: "input", placeholder: "会展中心 1 号厅" },
    { label: "参与人数上限", kind: "input", placeholder: "50" },
    { label: "活动议程", kind: "textarea", placeholder: "请填写活动议程", full: true },
  ],
  permissions: [
    { label: "角色范围", kind: "select", options: ["全平台", "本部门", "仅本人"] },
    { label: "数据权限", kind: "select", options: ["全部数据", "本部门数据", "仅本人数据"] },
    { label: "模块授权", kind: "textarea", placeholder: "会员管理、招商线索、活动预约、知识库、系统设置", full: true },
    { label: "审批人", kind: "input", placeholder: "请选择审批人" },
  ],
};

export default function UatDialog({
  visible,
  pageId,
  onClose,
}: {
  visible: boolean;
  pageId: PageId;
  onClose: () => void;
}) {
  const fields = [...commonFields, ...(pageExtraFields[pageId] ?? [])];
  return (
    <Dialog
      visible={visible}
      header={`${PAGE_NAMES[pageId]} · 新建 / 编辑`}
      onClose={onClose}
      onConfirm={onClose}
      confirmBtn="保存"
      cancelBtn="取消"
      dialogClassName="uat-dialog"
      destroyOnClose={false}
    >
      <Form labelWidth={96} labelAlign="right" colon={false} className="uat-dialog-form">
        {fields.map((field) => (
          <Form.FormItem key={field.label} label={field.label}>
            {field.kind === "input" && <Input placeholder={field.placeholder ?? "请输入"} />}
            {field.kind === "select" && (
              <Select placeholder="请选择" options={field.options.map((value) => ({ label: value, value }))} />
            )}
            {field.kind === "textarea" && <Textarea placeholder={field.placeholder ?? "请输入"} autosize={{ minRows: 3, maxRows: 6 }} />}
            {field.kind === "radio" && (
              <RadioGroup defaultValue={field.options[0]}>
                {field.options.map((value) => (
                  <Radio key={value} value={value}>
                    {value}
                  </Radio>
                ))}
              </RadioGroup>
            )}
          </Form.FormItem>
        ))}
      </Form>
    </Dialog>
  );
}
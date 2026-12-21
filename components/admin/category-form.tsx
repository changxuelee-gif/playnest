"use client";

import { Save } from "lucide-react";
import { saveCategoryAction } from "@/lib/actions/admin";
import { useActionForm } from "@/lib/forms/use-action-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, Input, Label } from "@/components/ui/field";

export type CategoryDefaults = {
  id?: string;
  name?: string;
  slug?: string;
  description?: string;
  icon?: string;
  sortOrder?: number;
};

export function CategoryForm({ defaults = {} }: { defaults?: CategoryDefaults }) {
  const { state, pending, onSubmit } = useActionForm(saveCategoryAction);
  const editing = Boolean(defaults.id);

  return (
    <form onSubmit={onSubmit} className="card-surface p-4">
      {editing ? <input type="hidden" name="id" value={defaults.id} /> : null}
      <h2 className="mb-3 text-sm font-bold text-ink">{editing ? "编辑分类" : "新增分类"}</h2>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field>
          <Label htmlFor="cat-name" required>
            名称
          </Label>
          <Input id="cat-name" name="name" required maxLength={20} defaultValue={defaults.name} />
          <FieldError message={state.fields?.name} />
        </Field>
        <Field>
          <Label htmlFor="cat-slug" required hint="小写字母/数字/-">
            Slug
          </Label>
          <Input
            id="cat-slug"
            name="slug"
            required
            maxLength={40}
            pattern="[a-z0-9-]+"
            defaultValue={defaults.slug}
          />
          <FieldError message={state.fields?.slug} />
        </Field>
        <Field>
          <Label htmlFor="cat-icon" hint="可用 emoji">
            图标
          </Label>
          <Input id="cat-icon" name="icon" maxLength={8} defaultValue={defaults.icon} />
        </Field>
        <Field>
          <Label htmlFor="cat-order">排序</Label>
          <Input
            id="cat-order"
            name="sortOrder"
            type="number"
            min={0}
            max={999}
            defaultValue={defaults.sortOrder ?? 0}
          />
        </Field>
      </div>
      <Field>
        <Label htmlFor="cat-desc">描述</Label>
        <Input id="cat-desc" name="description" maxLength={200} defaultValue={defaults.description} />
      </Field>

      {state.error ? (
        <p role="alert" className="mb-2 text-[11px] text-danger">
          {state.error}
        </p>
      ) : null}
      {state.ok && state.message ? (
        <p role="status" className="mb-2 text-[11px] text-ok">
          {state.message}
        </p>
      ) : null}

      <Button type="submit" size="sm" disabled={pending}>
        <Save className="h-3.5 w-3.5" aria-hidden />
        {pending ? "保存中…" : editing ? "保存修改" : "创建分类"}
      </Button>
    </form>
  );
}

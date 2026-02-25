import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Trash2, GripVertical } from "lucide-react";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { CreateQuestionRequest, SurveyQuestion } from "../types";

const questionSchema = z.object({
  questionText: z.string().min(5, "Question must be at least 5 characters"),
  questionType: z.enum([
    "MultipleChoice",
    "Checkbox",
    "ShortText",
    "LongText",
    "Rating",
    "Scale",
    "YesNo",
    "Dropdown",
    "RankingOrder",
  ]),
  category: z.enum([
    "Demographics",
    "Training",
    "WorkEnvironment",
    "GenderSensitivity",
    "PolicyAwareness",
    "ResourceAllocation",
    "Impact",
    "Satisfaction",
    "Custom",
  ]),
  isRequired: z.boolean().default(true),
  saveToQuestionBank: z.boolean().default(false),
  options: z.array(z.string()).optional(),
  allowOther: z.boolean().optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  scale: z.number().optional(),
});

type QuestionFormValues = z.infer<typeof questionSchema>;

interface QuestionBuilderProps {
  orderIndex: number;
  onAdd: (
    question: Omit<CreateQuestionRequest, "surveyId">,
    saveToBank?: boolean
  ) => void;
  onCancel?: () => void;
  initialData?: Partial<SurveyQuestion>;
}

const questionTypeInfo: Record<
  SurveyQuestion["questionType"],
  {
    label: string;
    description: string;
    needsOptions: boolean;
    needsScale?: boolean;
  }
> = {
  MultipleChoice: {
    label: "Multiple Choice",
    description: "Single selection from options",
    needsOptions: true,
  },
  Checkbox: {
    label: "Checkbox",
    description: "Multiple selections allowed",
    needsOptions: true,
  },
  ShortText: {
    label: "Short Text",
    description: "Brief text response",
    needsOptions: false,
  },
  LongText: {
    label: "Long Text",
    description: "Detailed text response",
    needsOptions: false,
  },
  Rating: {
    label: "Rating",
    description: "Star rating (1-5)",
    needsOptions: false,
  },
  Scale: {
    label: "Scale",
    description: "Numerical scale",
    needsOptions: false,
    needsScale: true,
  },
  YesNo: {
    label: "Yes/No",
    description: "Binary choice",
    needsOptions: false,
  },
  Dropdown: {
    label: "Dropdown",
    description: "Select from dropdown list",
    needsOptions: true,
  },
  RankingOrder: {
    label: "Ranking Order",
    description: "Rank options in order",
    needsOptions: true,
  },
};

const categoryInfo = {
  Demographics: "Age, gender, position, department",
  Training: "Training needs and history",
  WorkEnvironment: "Workplace conditions",
  GenderSensitivity: "Gender awareness and sensitivity",
  PolicyAwareness: "Knowledge of policies",
  ResourceAllocation: "Budget and resource distribution",
  Impact: "Program/initiative impact",
  Satisfaction: "Satisfaction levels",
  Custom: "Custom category",
};

export function QuestionBuilder({
  orderIndex,
  onAdd,
  onCancel,
  initialData,
}: QuestionBuilderProps) {
  const [options, setOptions] = useState<string[]>(
    initialData?.options || [""]
  );

  const form = useForm<QuestionFormValues>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      questionText: initialData?.questionText || "",
      questionType: initialData?.questionType || "MultipleChoice",
      category: initialData?.category || "Custom",
      isRequired: initialData?.isRequired ?? true,
      allowOther: initialData?.settings?.allowOther || false,
      min: initialData?.settings?.min || 1,
      max: initialData?.settings?.max || 10,
      scale: initialData?.settings?.scale || 10,
    },
  });

  const questionType = form.watch("questionType");
  const typeInfo = questionTypeInfo[questionType];

  const handleAddOption = () => {
    setOptions([...options, ""]);
  };

  const handleRemoveOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const onSubmit = (values: QuestionFormValues) => {
    const settings: any = {};

    if (values.allowOther) {
      settings.allowOther = true;
    }

    if (typeInfo.needsScale) {
      settings.min = values.min;
      settings.max = values.max;
      settings.scale = values.scale;
    }

    const question: Omit<CreateQuestionRequest, "surveyId"> = {
      questionText: values.questionText,
      questionType: values.questionType,
      category: values.category,
      isRequired: values.isRequired,
      orderIndex,
      ...(typeInfo.needsOptions && {
        options: options.filter((opt) => opt.trim() !== ""),
      }),
      ...(Object.keys(settings).length > 0 && { settings }),
    };

    onAdd(question, values.saveToQuestionBank);
    form.reset();
    setOptions([""]);
  };

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div className="flex items-center gap-2">
        <GripVertical className="h-5 w-5 text-muted-foreground" />
        <h4 className="font-medium">Question {orderIndex}</h4>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* Question Text */}
          <FormField
            control={form.control}
            name="questionText"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Question Text *</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Enter your question here..."
                    className="min-h-[80px]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            {/* Question Type */}
            <FormField
              control={form.control}
              name="questionType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Question Type *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(questionTypeInfo).map(([value, info]) => (
                        <SelectItem key={value} value={value}>
                          <div className="flex flex-col">
                            <span className="font-medium">{info.label}</span>
                            <span className="text-xs text-muted-foreground">
                              {info.description}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Category */}
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(categoryInfo).map(([value, desc]) => (
                        <SelectItem key={value} value={value}>
                          <div className="flex flex-col">
                            <span className="font-medium">{value}</span>
                            <span className="text-xs text-muted-foreground">
                              {desc}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Options (for Multiple Choice, Checkbox, Dropdown, Ranking) */}
          {typeInfo.needsOptions && (
            <div className="space-y-2">
              <FormLabel>Options *</FormLabel>
              <div className="space-y-2">
                {options.map((option, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={option}
                      onChange={(e) =>
                        handleOptionChange(index, e.target.value)
                      }
                      placeholder={`Option ${index + 1}`}
                    />
                    {options.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveOption(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddOption}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Option
              </Button>

              <FormField
                control={form.control}
                name="allowOther"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2 space-y-0">
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <FormLabel className="!mt-0">
                      Allow "Other" option
                    </FormLabel>
                  </FormItem>
                )}
              />
            </div>
          )}

          {/* Scale Settings */}
          {typeInfo.needsScale && (
            <div className="grid grid-cols-3 gap-4 rounded-lg border p-3">
              <FormField
                control={form.control}
                name="min"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Min</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="max"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Max</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="scale"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Scale</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          )}

          {/* Required Switch */}
          <FormField
            control={form.control}
            name="isRequired"
            render={({ field }) => (
              <FormItem className="flex items-center gap-2 space-y-0">
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <FormLabel className="!mt-0">Required question</FormLabel>
              </FormItem>
            )}
          />

          {/* Save to Question Bank Switch */}
          <FormField
            control={form.control}
            name="saveToQuestionBank"
            render={({ field }) => (
              <FormItem className="flex items-center gap-2 space-y-0">
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <FormLabel className="!mt-0">
                  Save to Question Bank for reuse
                </FormLabel>
              </FormItem>
            )}
          />

          {/* Actions */}
          <div className="flex justify-end gap-2">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
            <Button type="submit">
              <Plus className="mr-2 h-4 w-4" />
              Add Question
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

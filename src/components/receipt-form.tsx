import { type Control, Controller } from "react-hook-form";
import { Text, TextInput, View } from "react-native";

export interface ReceiptFormValues {
  referenceNumber: string;
  transactionAt: string;
  transactionType: string;
  amount: string;
  currency: string;
  fromAccount: string;
  toAccount: string;
  status: string;
  recipientName: string;
  comment: string;
  rawText: string;
}

export const EMPTY_RECEIPT_FORM: ReceiptFormValues = {
  referenceNumber: "",
  transactionAt: "",
  transactionType: "",
  amount: "",
  currency: "SDG",
  fromAccount: "",
  toAccount: "",
  status: "",
  recipientName: "",
  comment: "",
  rawText: "",
};

function FieldInput({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  error,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "decimal-pad";
  error?: string;
}) {
  return (
    <View className="gap-1.5">
      <Text className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9ca3af"
        keyboardType={keyboardType ?? "default"}
        className={
          error
            ? "rounded-xl border border-destructive bg-card px-3.5 py-3 text-base text-foreground"
            : "rounded-xl border border-input bg-card px-3.5 py-3 text-base text-foreground"
        }
      />
      {error ? <Text className="text-xs text-destructive">{error}</Text> : null}
    </View>
  );
}

export function ReceiptForm({ control }: { control: Control<ReceiptFormValues> }) {
  return (
    <View className="gap-3">
      <Controller
        control={control}
        name="referenceNumber"
        render={({ field, fieldState }) => (
          <FieldInput
            label="Reference Number (رقم العملية)"
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="transactionAt"
        render={({ field, fieldState }) => (
          <FieldInput
            label="Date & Time (التاريخ والوقت)"
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="transactionType"
        render={({ field, fieldState }) => (
          <FieldInput
            label="Transaction Type (نوع العملية)"
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Controller
            control={control}
            name="amount"
            render={({ field, fieldState }) => (
              <FieldInput
                label="Amount (المبلغ)"
                value={field.value}
                onChangeText={field.onChange}
                keyboardType="decimal-pad"
                error={fieldState.error?.message}
              />
            )}
          />
        </View>
        <View className="w-24">
          <Controller
            control={control}
            name="currency"
            render={({ field, fieldState }) => (
              <FieldInput
                label="Currency"
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
        </View>
      </View>
      <Controller
        control={control}
        name="fromAccount"
        render={({ field, fieldState }) => (
          <FieldInput
            label="From Account (من)"
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="toAccount"
        render={({ field, fieldState }) => (
          <FieldInput
            label="To Account (إلى)"
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="status"
        render={({ field, fieldState }) => (
          <FieldInput
            label="Status (الحالة)"
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="recipientName"
        render={({ field, fieldState }) => (
          <FieldInput
            label="Recipient Name (إسم المرسل اليه)"
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="comment"
        render={({ field, fieldState }) => (
          <FieldInput
            label="Comment (التعليق)"
            value={field.value}
            onChangeText={field.onChange}
            placeholder="Optional"
            error={fieldState.error?.message}
          />
        )}
      />
    </View>
  );
}

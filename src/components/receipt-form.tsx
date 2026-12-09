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
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "decimal-pad";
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
        className="rounded-xl border border-input bg-card px-3.5 py-3 text-base text-foreground"
      />
    </View>
  );
}

export function ReceiptForm({
  values,
  onChange,
}: {
  values: ReceiptFormValues;
  onChange: <K extends keyof ReceiptFormValues>(key: K, value: ReceiptFormValues[K]) => void;
}) {
  return (
    <View className="gap-3">
      <FieldInput
        label="Reference Number (رقم العملية)"
        value={values.referenceNumber}
        onChangeText={(v) => onChange("referenceNumber", v)}
      />
      <FieldInput
        label="Date & Time (التاريخ والوقت)"
        value={values.transactionAt}
        onChangeText={(v) => onChange("transactionAt", v)}
      />
      <FieldInput
        label="Transaction Type (نوع العملية)"
        value={values.transactionType}
        onChangeText={(v) => onChange("transactionType", v)}
      />
      <View className="flex-row gap-3">
        <View className="flex-1">
          <FieldInput
            label="Amount (المبلغ)"
            value={values.amount}
            onChangeText={(v) => onChange("amount", v)}
            keyboardType="decimal-pad"
          />
        </View>
        <View className="w-24">
          <FieldInput
            label="Currency"
            value={values.currency}
            onChangeText={(v) => onChange("currency", v)}
          />
        </View>
      </View>
      <FieldInput
        label="From Account (من)"
        value={values.fromAccount}
        onChangeText={(v) => onChange("fromAccount", v)}
      />
      <FieldInput
        label="To Account (إلى)"
        value={values.toAccount}
        onChangeText={(v) => onChange("toAccount", v)}
      />
      <FieldInput
        label="Status (الحالة)"
        value={values.status}
        onChangeText={(v) => onChange("status", v)}
      />
      <FieldInput
        label="Recipient Name (إسم المرسل اليه)"
        value={values.recipientName}
        onChangeText={(v) => onChange("recipientName", v)}
      />
      <FieldInput
        label="Comment (التعليق)"
        value={values.comment}
        onChangeText={(v) => onChange("comment", v)}
        placeholder="Optional"
      />
    </View>
  );
}

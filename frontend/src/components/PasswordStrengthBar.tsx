import { Group, Progress, Text } from "@mantine/core";
import { getPasswordStrength } from "../utils/password";

export const PasswordStrengthBar = ({ password }: { password: string }) => {
  const { percent, label, color } = getPasswordStrength(password);

  return (
    <Group gap="sm" wrap="nowrap">
      <Progress
        value={percent}
        color={color}
        flex={1}
        aria-label="Password strength"
      />
      <Text size="sm" w={56} ta="right">
        {label || "–"}
      </Text>
    </Group>
  );
};

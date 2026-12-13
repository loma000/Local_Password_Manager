import { Button, CopyButton, Group, Text } from "@mantine/core";
import { useState } from "react";

// Fixed width, so the mask does not reveal the password's length.
const MASK = "••••••••••";

export const PasswordCell = ({ password }: { password: string }) => {
  const [visible, setVisible] = useState(false);

  return (
    <Group gap="xs" wrap="nowrap">
      <Text ff="monospace" size="sm" miw={100} style={{ wordBreak: "break-all" }}>
        {visible ? password : MASK}
      </Text>
      <Button
        size="compact-xs"
        variant="default"
        flex="none"
        onClick={() => setVisible((current) => !current)}
      >
        {visible ? "Hide" : "Show"}
      </Button>
      <CopyButton value={password}>
        {({ copied, copy }) => (
          <Button
            size="compact-xs"
            variant={copied ? "filled" : "default"}
            color="green"
            flex="none"
            onClick={copy}
          >
            {copied ? "Copied" : "Copy"}
          </Button>
        )}
      </CopyButton>
    </Group>
  );
};

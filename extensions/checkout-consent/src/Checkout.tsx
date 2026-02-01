import '@shopify/ui-extensions/preact';
import { render } from 'preact';
import { useState, useEffect, useRef } from 'preact/hooks';

declare const shopify: {
  buyerJourney: {
    intercept: (callback: (params: { canBlockProgress: boolean }) => {
      behavior: 'allow' | 'block';
      reason?: string;
      errors?: Array<{ message: string }>
    }) => () => void;
  };
  settings: {
    current: {
      checkbox_label?: string;
      error_message?: string;
    };
    subscribe: (callback: (settings: { checkbox_label?: string; error_message?: string }) => void) => () => void;
  };
  shop: {
    name: string;
    myshopifyDomain: string;
  };
};

export default async () => {
  render(<Extension />, document.body);
};

function Extension() {
  const [checked, setChecked] = useState(false);
  const [showError, setShowError] = useState(false);
  const [settings, setSettings] = useState(shopify.settings.current);
  const checkedRef = useRef(false);

  // Keep ref in sync with state
  useEffect(() => {
    checkedRef.current = checked;
  }, [checked]);

  // Subscribe to settings changes
  useEffect(() => {
    const unsubscribe = shopify.settings.subscribe((newSettings) => {
      setSettings(newSettings);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    // Intercept buyer journey to block checkout if not checked
    const unsubscribe = shopify.buyerJourney.intercept(({ canBlockProgress }) => {
      if (canBlockProgress && !checkedRef.current) {
        setShowError(true);
        return {
          behavior: 'block',
          reason: 'Consent required',
        };
      }
      setShowError(false);
      return { behavior: 'allow' };
    });

    return unsubscribe;
  }, []);

  function handleChange(newChecked: boolean) {
    setChecked(newChecked);
    if (newChecked) {
      setShowError(false);
    }
  }

  const shopName = shopify.shop.name;
  const defaultLabel = `I have already contacted ${shopName} regarding the terms and conditions.`;
  const label = settings.checkbox_label || defaultLabel;
  const errorMessage = settings.error_message || 'Please check this box if you want to proceed.';

  return (
    <s-box
      background="subdued"
      borderRadius="base"
      borderWidth="base"
      padding="base"
    >
      <s-checkbox
        checked={checked}
        onChange={(e: Event) => {
          const target = e.target as HTMLInputElement;
          handleChange(target.checked);
        }}
        label={label}
        error={showError ? errorMessage : undefined}
      />
    </s-box>
  );
}

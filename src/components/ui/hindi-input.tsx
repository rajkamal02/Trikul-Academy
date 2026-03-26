import React, { useState } from 'react';
import { ReactTransliterate } from 'react-transliterate';
import "react-transliterate/dist/index.css";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface HindiInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  type?: 'input' | 'textarea';
  id?: string;
}

/**
 * Component for Hindi typing (English/Hinglish to Hindi transliteration)
 */
export function HindiInput({ value, onChange, placeholder, className, type = 'input', id }: HindiInputProps) {
  return (
    <ReactTransliterate
      renderComponent={(props) => {
        const { value, onChange, ...rest } = props;
        if (type === 'textarea') {
          return (
            <Textarea
              {...rest}
              id={id}
              value={value}
              onChange={(e) => onChange(e)}
              placeholder={placeholder}
              className={className}
            />
          );
        }
        return (
          <Input
            {...rest}
            id={id}
            value={value}
            onChange={(e) => onChange(e)}
            placeholder={placeholder}
            className={className}
          />
        );
      }}
      value={value}
      onChangeText={(text) => onChange(text)}
      lang="hi"
      containerClassName="w-full"
    />
  );
}

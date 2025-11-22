import React from "react";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import { Button } from "../ui/button";

function CommonForm({
  formcontrols,
  formData,
  setFormData,
  onSubmit,
  buttonText,
  isBtnDisabled,
}) {
  function handleArrayChange(fieldName, index, subField, value) {
    const updatedArray = [...(formData[fieldName] || [])];
    updatedArray[index] = {
      ...updatedArray[index],
      [subField]: value,
    };
    setFormData({
      ...formData,
      [fieldName]: updatedArray,
    });
  }

  function addArrayItem(fieldName, fields) {
    const newItem = {};
    fields.forEach(f => {
      newItem[f.name] = "";
    });
    setFormData({
      ...formData,
      [fieldName]: [...(formData[fieldName] || []), newItem],
    });
  }

  function removeArrayItem(fieldName, index) {
    const updatedArray = [...(formData[fieldName] || [])];
    updatedArray.splice(index, 1);
    setFormData({
      ...formData,
      [fieldName]: updatedArray,
    });
  }

  function renderInputsByComponentType(getControlItem) {
    let element = null;
    const value = formData[getControlItem.name] || "";

    switch (getControlItem.componentType || getControlItem.type) {
      case "array":
        element = (
          <div className="space-y-3">
            {(formData[getControlItem.name] || []).map((item, index) => (
              <div
                key={index}
                className="p-3 border rounded-md bg-gray-50 space-y-2"
              >
                {getControlItem.fields.map((field) => (
                  <div key={field.name}>
                    <Label>{field.label}</Label>
                    <Input
                      type={field.type}
                      placeholder={field.placeholder}
                      value={item[field.name] || ""}
                      onChange={(e) =>
                        handleArrayChange(
                          getControlItem.name,
                          index,
                          field.name,
                          e.target.value
                        )
                      }
                    />
                  </div>
                ))}
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() =>
                    removeArrayItem(getControlItem.name, index)
                  }
                >
                  Remove
                </Button>
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                addArrayItem(getControlItem.name, getControlItem.fields)
              }
            >
              + Add Bill
            </Button>
          </div>
        );
        break;

      case "input":
        element = (
          <Input
            type={getControlItem.type}
            id={getControlItem.name}
            placeholder={getControlItem.placeholder}
            value={value}
            onChange={(event) =>
              setFormData({
                ...formData,
                [getControlItem.name]: event.target.value,
              })
            }
          />
        );
        break;

      case "select":
        element = (
          <Select
            onValueChange={(val) => {
              setFormData({ ...formData, [getControlItem.name]: val });
            }}
            value={value}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder={getControlItem.label} />
            </SelectTrigger>
            <SelectContent>
              {getControlItem.options?.map((optionItem) => (
                <SelectItem key={optionItem.id} value={optionItem.id}>
                  {optionItem.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
        break;

      case "textarea":
        element = (
          <Textarea
            name={getControlItem.name}
            placeholder={getControlItem.placeholder}
            id={getControlItem.id}
            value={value}
            onChange={(event) =>
              setFormData({
                ...formData,
                [getControlItem.name]: event.target.value,
              })
            }
          />
        );
        break;

      default:
        element = (
          <Input
            type={getControlItem.type}
            id={getControlItem.name}
            placeholder={getControlItem.placeholder}
            value={value}
            onChange={(event) =>
              setFormData({
                ...formData,
                [getControlItem.name]: event.target.value,
              })
            }
            disabled={getControlItem.disabled || false} 
          />
        );
        break;
    }
    return element;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="flex flex-col gap-3">
        {formcontrols.map((controlItem) => (
          <div className="grid w-full gap-1.5" key={controlItem.name}>
            <Label className="mb-1">{controlItem.label}</Label>
            {renderInputsByComponentType(controlItem)}
          </div>
        ))}
      </div>
      <Button disabled={isBtnDisabled} type="submit" className="mt-2 w-full">
        {buttonText || "Submit"}
      </Button>
    </form>
  );
}



export default CommonForm;

import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { emojis, avatarBackground } from "./avatar-assets";
import { useReducer } from "react";
import {
  ACTIONS,
  type Action,
  type ChangeAvatarProps,
  type State,
} from "./portfolio-dialog-interfaces";
import PortfolioIcon from "../portfolio-list/portfolio-icon";
import { cn } from "@/lib/utils";

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case ACTIONS.SELECTED_COLOR:
      return { ...state, selectedColor: action.payload };
    case ACTIONS.SELECTED_LOGO:
      return { ...state, selectedLogo: action.payload };
    case ACTIONS.HOVERED_COLOR:
      return { ...state, hoveredColor: action.payload };
    case ACTIONS.HOVERED_LOGO:
      return { ...state, hoveredLogo: action.payload };
    default:
      return state;
  }
};

export function ChangeAvatar({
  changeProfileAvatar,
  iconProperties,
}: ChangeAvatarProps) {
  const initialState: State = {
    selectedColor: iconProperties.color,
    selectedLogo: iconProperties.avatar,
    hoveredColor: iconProperties.color,
    hoveredLogo: iconProperties.avatar,
  };

  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center gap-4">
        <PortfolioIcon
          size="large"
          color={state.hoveredColor}
          avatar={state.hoveredLogo}
        />

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {avatarBackground.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={`Select color ${color}`}
              onClick={() =>
                dispatch({ type: ACTIONS.SELECTED_COLOR, payload: color })
              }
              onMouseEnter={() =>
                dispatch({ type: ACTIONS.HOVERED_COLOR, payload: color })
              }
              onMouseLeave={() =>
                dispatch({
                  type: ACTIONS.HOVERED_COLOR,
                  payload: state.selectedColor,
                })
              }
              className={cn(
                "size-6 rounded-full transition-transform hover:scale-110",
                state.selectedColor === color &&
                  "ring-2 ring-primary ring-offset-2 ring-offset-background"
              )}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">Icon</p>
        <div className="grid grid-cols-6 gap-2">
          {emojis.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() =>
                dispatch({ type: ACTIONS.SELECTED_LOGO, payload: emoji })
              }
              onMouseEnter={() =>
                dispatch({ type: ACTIONS.HOVERED_LOGO, payload: emoji })
              }
              onMouseLeave={() =>
                dispatch({
                  type: ACTIONS.HOVERED_LOGO,
                  payload: state.selectedLogo,
                })
              }
              className={cn(
                "flex size-10 items-center justify-center rounded-lg text-2xl transition-colors hover:bg-muted",
                state.selectedLogo === emoji &&
                  "bg-muted ring-2 ring-primary/60"
              )}
            >
              {emoji}
            </button>
          ))}
        </div>
      </div>

      <DialogFooter>
        <Button
          type="button"
          onClick={() =>
            changeProfileAvatar({
              color: state.selectedColor,
              avatar: state.selectedLogo,
            })
          }
          className="w-full"
        >
          Apply Icon
        </Button>
      </DialogFooter>
    </div>
  );
}

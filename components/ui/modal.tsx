"use client";

import { Fragment, type ReactNode, useRef } from "react";
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import ActionButton from "./action-button";

type ModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  panelClassName?: string;
};

export default function Modal({
  open,
  title,
  onClose,
  children,
  panelClassName,
}: ModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <Transition appear show={open} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-50"
        initialFocus={closeButtonRef}
        onClose={onClose}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>

        <TransitionChild
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div
            className="fixed inset-0 backdrop-blur-md bg-black/40"
            aria-hidden="true"
          />
        </TransitionChild>

        <TransitionChild
          as={Fragment}
          enter="transform transition ease-in-out duration-300"
          enterFrom="translate-y-full opacity-75"
          enterTo="translate-y-0 opacity-100"
          leave="transform transition ease-in-out duration-300"
          leaveFrom="translate-y-0 opacity-100"
          leaveTo="translate-y-full opacity-75"
        >
          <div className="fixed inset-0 flex items-end justify-center p-0 md:items-center md:p-4">
            <DialogPanel className={`relative flex w-full max-w-md flex-col overflow-hidden transform shadow-xl transition-all rounded-t-4xl md:rounded-4xl h-[96dvh] md:h-[60dvh] lg:h-[90vh] min-h-[96dvh] md:min-h-[60dvh] lg:min-h-[90vh] max-h-[96dvh] lg:max-h-[90vh] bg-background-secondary ${panelClassName ?? ""}`}>
              <div className="absolute left-0 top-0 z-30 p-3">
                <ActionButton
                  ref={closeButtonRef}
                  icon="close"
                  label="Close Modal"
                  size={26}
                  onClick={onClose}
                  className="brightness-150"
                />
              </div>
              <div className="relative h-full w-full">{children}</div>
            </DialogPanel>
          </div>
        </TransitionChild>
      </Dialog>
    </Transition>
  );
}

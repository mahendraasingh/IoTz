#include "main.h"

volatile uint8_t debounceFlag = 0;

int main(void){

	// Enable the CLOCK pins
	RCC->AHB1ENR |= (1 << 0);      // GPIOA
	RCC->AHB1ENR |= (1 << 1);      // GPIOB
	RCC->APB2ENR |= (1 << 14);     // SYSCFG

	// Configuring PA5 as Output
	GPIOA->MODER &= ~(3 << (5 * 2));
	GPIOA->MODER |=  (1 << (5 * 2));

	// Configuring PB0 as Input
	GPIOB->MODER &= ~(3 << (0 * 2));

	// Enable Internal Pull-Up
	GPIOB->PUPDR &= ~(3 << (0 * 2));
	GPIOB->PUPDR |=  (1 << (0 * 2));

	// Configure EXTI0 to PB0
	SYSCFG->EXTICR[0] &= ~(0xF << 0);
	SYSCFG->EXTICR[0] |=  (1 << 0);

	// Configure EXTI
	EXTI->IMR  |= (1 << 0);
	EXTI->FTSR |= (1 << 0);
	EXTI->RTSR &= ~(1 << 0);

	// Clear any Pending Interrupt
	EXTI->PR = (1 << 0);

	// Enable EXTI0 Interrupt
	NVIC_EnableIRQ(EXTI0_IRQn);

	// Configure SysTick for 20 ms
	SysTick->LOAD = 320000 - 1;
	SysTick->VAL = 0;

	// Processor Clock
	SysTick->CTRL |= (1 << 2);

	// Enable SysTick Interrupt
	SysTick->CTRL |= (1 << 1);

	// Keep Counter Disabled
	SysTick->CTRL &= ~(1 << 0);

	while(1){

	}

}
